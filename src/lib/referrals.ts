import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  runTransaction,
  increment
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { UserProfile, Referral } from '@/types';

// ─── Reward tuning ───────────────────────────────────────
/** Points credited to the link OWNER when someone joins via their link */
export const REFERRER_REWARD = 100;
/** Points credited to the user who joined via someone's link (slightly less) */
export const REFERRED_REWARD = 50;

// ─── Storage keys ────────────────────────────────────────
/** Where we stash the pending referral code between sign-in and profile creation */
const PENDING_REFERRAL_KEY = 'dg_pending_referral';

// ─── Link / code helpers ─────────────────────────────────

/** Build the public invite URL for a referral code */
export function buildReferralLink(code: string): string {
  const base = typeof window !== 'undefined' ? window.location.origin : '';
  return `${base}/?ref=${encodeURIComponent(code)}`;
}

/** Read a `?ref=...` parameter from the current URL (if any) and persist it.
 *  Call once at app boot — survives the OAuth round trip via localStorage. */
export function captureReferralFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const url = new URL(window.location.href);
    const ref = url.searchParams.get('ref');
    if (!ref) return null;
    localStorage.setItem(PENDING_REFERRAL_KEY, ref.trim());
    // Strip from URL so a refresh doesn't keep re-applying it.
    url.searchParams.delete('ref');
    window.history.replaceState({}, '', url.toString());
    return ref.trim();
  } catch {
    return null;
  }
}

export function getPendingReferralCode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(PENDING_REFERRAL_KEY);
  } catch {
    return null;
  }
}

export function clearPendingReferralCode(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PENDING_REFERRAL_KEY);
  } catch {
    /* noop */
  }
}

// ─── Code lifecycle ──────────────────────────────────────

/** Generate a fresh 8-char human-friendly code (avoids ambiguous chars) */
function generateCode(): string {
  // Avoid 0/O, 1/I/l
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

/**
 * Ensure the current user has a referral code. Creates one if missing.
 * Returns the code (existing or new). Idempotent.
 */
export async function ensureReferralCode(profile: UserProfile): Promise<string> {
  if (profile.referralCode) return profile.referralCode;

  // Try up to a few times in case of (extremely rare) collision.
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode();
    const codeRef = doc(db, COLLECTIONS.referralCodes, code);
    try {
      await runTransaction(db, async (tx) => {
        const existing = await tx.get(codeRef);
        if (existing.exists()) throw new Error('collision');
        tx.set(codeRef, {
          code,
          uid: profile.uid,
          createdAt: serverTimestamp()
        });
        const userRef = doc(db, COLLECTIONS.users, profile.uid);
        tx.update(userRef, { referralCode: code });
      });
      return code;
    } catch (e) {
      if (e instanceof Error && e.message === 'collision') continue;
      throw e;
    }
  }
  throw new Error('Could not allocate referral code');
}

/**
 * Look up the uid that owns a referral code (case-insensitive on input).
 * Returns null if not found.
 */
export async function resolveReferralCode(code: string): Promise<string | null> {
  const clean = code.trim().toUpperCase();
  if (!clean) return null;
  const ref = doc(db, COLLECTIONS.referralCodes, clean);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return (snap.data().uid as string) ?? null;
}

// ─── Redemption (referred-user side) ─────────────────────

export interface RedeemResult {
  ok: boolean;
  reason?: 'self' | 'already' | 'invalid_code' | 'no_profile';
  referrerUid?: string;
}

/**
 * Apply a referral code for a newly-created user. Idempotent:
 *  - won't credit twice (referralRewardClaimed flag)
 *  - won't allow self-referral
 *  - silently no-ops if the code is invalid
 *
 * Self-credit pattern (firestore rules friendly):
 *   1. creates /referrals/{referrerUid}_{newUid} with referrerCredited=false
 *   2. credits ONLY the new user's points (they own their profile doc)
 *   3. sets referredBy + referralRewardClaimed on the new user
 *   4. writes a pointsTxn ledger entry for the new user
 *
 * The REFERRER's reward is credited later by their own client when it sees
 * the new referral doc (see `creditPendingReferrer`).
 */
export async function redeemReferralCode(
  newUser: UserProfile,
  code: string
): Promise<RedeemResult> {
  const referrerUid = await resolveReferralCode(code);
  if (!referrerUid) return { ok: false, reason: 'invalid_code' };
  if (referrerUid === newUser.uid) return { ok: false, reason: 'self' };
  if (newUser.referralRewardClaimed) return { ok: false, reason: 'already' };

  const referredRef = doc(db, COLLECTIONS.users, newUser.uid);
  const referralId = `${referrerUid}_${newUser.uid}`;
  const referralRef = doc(db, COLLECTIONS.referrals, referralId);

  const refDoc: Referral = {
    id: referralId,
    referrerUid,
    referredUid: newUser.uid,
    referredName: newUser.displayName,
    referredPhoto: newUser.photoURL,
    referredHandle: newUser.handle,
    referrerReward: REFERRER_REWARD,
    referredReward: REFERRED_REWARD,
    referrerCredited: false,
    createdAt: Date.now()
  };

  // With persistentLocalCache, setDoc resolves after the local IndexedDB
  // write — not after server confirmation. The transaction always hits the
  // server, so the user doc may not exist there yet. Retry with backoff.
  //
  // We do NOT read referralRef inside the transaction: the Firestore rule only
  // allows the referrer to read it, not the new user. Idempotency is handled
  // by checking referralRewardClaimed on the user's own profile (server-side).
  let lastErr: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt > 0) {
      await new Promise<void>((r) => setTimeout(r, 400 * attempt));
    }
    try {
      await runTransaction(db, async (tx) => {
        const userSnap = await tx.get(referredRef);

        if (!userSnap.exists()) throw new Error('user_pending');
        const userData = userSnap.data() as UserProfile;
        if (userData.referralRewardClaimed) throw new Error('already');

        tx.set(referralRef, { ...refDoc, _serverCreatedAt: serverTimestamp() });
        // Credit ONLY the new user (we own this doc).
        tx.update(referredRef, {
          points: increment(REFERRED_REWARD),
          totalPointsEarned: increment(REFERRED_REWARD),
          referredBy: referrerUid,
          referralRewardClaimed: true
        });
      });
      lastErr = null;
      break;
    } catch (e) {
      if (e instanceof Error && e.message === 'already') {
        return { ok: false, reason: 'already' };
      }
      if (e instanceof Error && e.message === 'user_pending') {
        lastErr = e;
        continue;
      }
      throw e;
    }
  }
  if (lastErr) throw lastErr;

  // Best-effort ledger entry — non-critical.
  setDoc(
    doc(db, COLLECTIONS.pointsTxns(newUser.uid), `referral_${referrerUid}`),
    {
      id: `referral_${referrerUid}`,
      uid: newUser.uid,
      amount: REFERRED_REWARD,
      reason: 'referral_referred',
      ref: referralId,
      createdAt: Date.now(),
      _serverCreatedAt: serverTimestamp()
    }
  ).catch(() => { /* noop — ledger is informational */ });

  return { ok: true, referrerUid };
}

// ─── Pending-credit processor (referrer side) ────────────

/**
 * Self-credit a single pending referral on behalf of the referrer.
 * Caller MUST be the referrer (rules enforce this).
 *
 * Atomically:
 *   - increments points/totalPointsEarned on the referrer's own user doc
 *   - flips referrerCredited=true on the referral doc
 *
 * Safe to call multiple times — second call no-ops via the credited flag.
 */
export async function creditPendingReferrer(
  referrerUid: string,
  referral: Referral
): Promise<boolean> {
  if (referral.referrerCredited) return false;
  if (referral.referrerUid !== referrerUid) return false;

  const userRef = doc(db, COLLECTIONS.users, referrerUid);
  const referralRef = doc(db, COLLECTIONS.referrals, referral.id);

  try {
    await runTransaction(db, async (tx) => {
      const fresh = await tx.get(referralRef);
      if (!fresh.exists()) throw new Error('missing');
      const data = fresh.data() as Referral;
      if (data.referrerCredited) throw new Error('already');

      tx.update(userRef, {
        points: increment(data.referrerReward),
        totalPointsEarned: increment(data.referrerReward)
      });
      tx.update(referralRef, { referrerCredited: true });
    });
  } catch (e) {
    if (e instanceof Error && (e.message === 'already' || e.message === 'missing')) {
      return false;
    }
    throw e;
  }

  // Best-effort ledger entry.
  setDoc(
    doc(db, COLLECTIONS.pointsTxns(referrerUid), `referral_${referral.referredUid}`),
    {
      id: `referral_${referral.referredUid}`,
      uid: referrerUid,
      amount: referral.referrerReward,
      reason: 'referral_referrer',
      ref: referral.id,
      createdAt: Date.now(),
      _serverCreatedAt: serverTimestamp()
    }
  ).catch(() => {
    /* noop */
  });

  return true;
}

/** Make sure the user record knows they're "claimed" even if we want to mark only that flag. */
export async function markReferralClaimed(uid: string): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.users, uid), { referralRewardClaimed: true });
}
