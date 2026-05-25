import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import { DEFAULT_ACTIVE } from '@/config/exercises';
import type { UserProfile } from '@/types';
import { nanoId } from './utils';

/** Fetch user profile. Returns null if profile doesn't exist yet. */
export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, COLLECTIONS.users, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

interface CreateProfileInput {
  displayName: string;
  email: string | null;
  photoURL: string | null;
  weight: number;
  height: number;
  age?: number;
  goal?: UserProfile['goal'];
}

/** Create a new user profile during onboarding. */
export async function createUserProfile(
  uid: string,
  input: CreateProfileInput
): Promise<UserProfile & { referralApplied: boolean }> {
  const now = Date.now();

  // Generate a human-friendly handle from display name + random suffix
  const baseName = input.displayName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 12) || 'user';
  const handle = `${baseName}_${nanoId(5).toLowerCase()}`;

  const profile: UserProfile = {
    uid,
    displayName: input.displayName,
    email: input.email,
    photoURL: input.photoURL,
    weight: input.weight,
    height: input.height,
    age: input.age,
    goal: input.goal ?? 'general',
    createdAt: now,
    handle,
    points: 0,
    totalPointsEarned: 0,
    referredBy: null,
    referralRewardClaimed: false,
    settings: {
      theme: 'dark',
      notifications: false,
      language: 'uz',
      activeExercises: DEFAULT_ACTIVE,
      proteinMultiplier: 2.2
    },
    stats: {
      totalReps: 0,
      totalActiveDays: 0,
      totalCompletedDays: 0,
      currentStreak: 0,
      bestStreak: 0,
      xp: 0,
      level: 1,
      perExercise: {}
    }
  };

  const ref = doc(db, COLLECTIONS.users, uid);
  await setDoc(ref, {
    ...profile,
    // serverTimestamp is more reliable for ordering
    _serverCreatedAt: serverTimestamp()
  });

  // Best-effort referral redemption — never block profile creation on it.
  let referralApplied = false;
  try {
    const { getPendingReferralCode, clearPendingReferralCode, redeemReferralCode } =
      await import('./referrals');
    const pending = getPendingReferralCode();
    if (pending) {
      const res = await redeemReferralCode(profile, pending);
      // Clear regardless of outcome so we don't retry an invalid code on every signup.
      clearPendingReferralCode();
      if (res.ok) {
        profile.points = (profile.points ?? 0) + 50; // REFERRED_REWARD
        profile.referralRewardClaimed = true;
        referralApplied = true;
      } else {
        console.error('referral redemption rejected:', res.reason);
      }
    }
  } catch (err) {
    console.error('referral redemption failed:', err);
  }

  return { ...profile, referralApplied };
}

/** Partial profile update */
export async function updateUserProfile(
  uid: string,
  updates: Partial<UserProfile>
): Promise<void> {
  const ref = doc(db, COLLECTIONS.users, uid);
  await updateDoc(ref, {
    ...updates,
    _serverUpdatedAt: serverTimestamp()
  });
}
