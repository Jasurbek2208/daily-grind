import {
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  type FieldValue
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import { nanoId } from '@/lib/utils';
import type {
  Challenge,
  ChallengeMetric,
  DayLog,
  ExerciseId,
  UserProfile
} from '@/types';

const DAY_MS = 86_400_000;

export const CHALLENGE_DURATIONS = [3, 7, 14] as const;
export const CHALLENGE_TARGETS = [100, 300, 500, 1000] as const;

export const CHALLENGE_METRICS: { id: ChallengeMetric; emoji: string; tKey: string }[] = [
  { id: 'totalReps', emoji: '💪', tKey: 'challenges.metric.totalReps' },
  { id: 'pushup',    emoji: '🙌', tKey: 'challenges.metric.pushup' },
  { id: 'squat',     emoji: '🦵', tKey: 'challenges.metric.squat' },
  { id: 'situp',     emoji: '🧘', tKey: 'challenges.metric.situp' },
  { id: 'burpee',    emoji: '🔥', tKey: 'challenges.metric.burpee' }
];

interface CreateChallengeArgs {
  from: UserProfile;
  to: UserProfile;
  metric: ChallengeMetric;
  target: number;
  durationDays: number;
}

/**
 * Create a pending challenge from `from` → `to`.
 * Progress is empty until accepted.
 */
export async function createChallenge(args: CreateChallengeArgs): Promise<Challenge> {
  if (args.from.uid === args.to.uid) {
    throw new Error("O'zingizga challenge bera olmaysiz");
  }

  const id = nanoId(12);
  const now = Date.now();
  const data: Challenge = {
    id,
    users: [args.from.uid, args.to.uid].sort() as [string, string],
    fromUid: args.from.uid,
    toUid: args.to.uid,
    status: 'pending',
    metric: args.metric,
    target: args.target,
    durationDays: args.durationDays,
    startsAt: null,
    endsAt: null,
    progress: { [args.from.uid]: 0, [args.to.uid]: 0 },
    progressUpdatedAt: {},
    winnerUid: null,
    createdAt: now,
    updatedAt: now,
    fromName: args.from.displayName,
    fromPhoto: args.from.photoURL,
    fromHandle: args.from.handle,
    toName: args.to.displayName,
    toPhoto: args.to.photoURL,
    toHandle: args.to.handle
  };

  const ref = doc(db, COLLECTIONS.challenges, id);
  await setDoc(ref, {
    ...data,
    _serverCreatedAt: serverTimestamp()
  });
  return data;
}

/** Opponent accepts → start the clock */
export async function acceptChallenge(challenge: Challenge): Promise<void> {
  const now = Date.now();
  const ref = doc(db, COLLECTIONS.challenges, challenge.id);
  await updateDoc(ref, {
    status: 'active',
    startsAt: now,
    endsAt: now + challenge.durationDays * DAY_MS,
    updatedAt: now,
    _serverUpdatedAt: serverTimestamp()
  });
}

export async function declineChallenge(challengeId: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.challenges, challengeId);
  await updateDoc(ref, {
    status: 'declined',
    updatedAt: Date.now(),
    _serverUpdatedAt: serverTimestamp()
  });
}

export async function cancelChallenge(challengeId: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.challenges, challengeId);
  await deleteDoc(ref);
}

/** Remove finished/declined challenge from the list */
export async function dismissChallenge(challengeId: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.challenges, challengeId);
  await deleteDoc(ref);
}

/**
 * Push the caller's progress value into the challenge.
 * `value` is the FINAL count for the metric over the window (not a delta).
 */
export async function updateMyProgress(
  challenge: Challenge,
  myUid: string,
  value: number
): Promise<void> {
  if (challenge.status !== 'active') return;
  const ref = doc(db, COLLECTIONS.challenges, challenge.id);
  const safe = Math.max(0, Math.floor(value));

  const patch: Record<string, number | string | null | FieldValue> = {
    [`progress.${myUid}`]: safe,
    [`progressUpdatedAt.${myUid}`]: Date.now(),
    updatedAt: Date.now(),
    _serverUpdatedAt: serverTimestamp()
  };

  // Auto-complete if a target was set and someone reached it
  if (challenge.target > 0 && safe >= challenge.target) {
    patch.status = 'completed';
    patch.winnerUid = myUid;
  } else if (challenge.endsAt && Date.now() > challenge.endsAt) {
    // Window passed — declare based on current values (caller's value is freshest)
    patch.status = 'completed';
    const opponentUid = challenge.users.find((u) => u !== myUid)!;
    const opponentScore = challenge.progress[opponentUid] ?? 0;
    if (safe > opponentScore) patch.winnerUid = myUid;
    else if (safe < opponentScore) patch.winnerUid = opponentUid;
    else patch.winnerUid = null;
  }

  await updateDoc(ref, patch);
}

/**
 * Compute the caller's progress for a challenge given a slice of day logs.
 * Caller is responsible for loading day logs in the window — typically via
 * `useDateRange` with start = startsAt, end = endsAt.
 */
export function computeChallengeProgress(
  challenge: Challenge,
  logs: Record<string, DayLog>
): number {
  if (challenge.startsAt == null) return 0;
  const fromDate = new Date(challenge.startsAt);
  const toDate = challenge.endsAt ? new Date(challenge.endsAt) : new Date();
  const startKey = isoDateKey(fromDate);
  const endKey = isoDateKey(toDate);

  let total = 0;
  for (const log of Object.values(logs)) {
    if (!log.date) continue;
    if (log.date < startKey || log.date > endKey) continue;
    const ex = log.exercises ?? {};
    if (challenge.metric === 'totalReps') {
      for (const v of Object.values(ex)) total += v ?? 0;
    } else {
      total += ex[challenge.metric as ExerciseId] ?? 0;
    }
  }
  return total;
}

function isoDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Returns ms remaining (>=0). 0 if already expired.
 */
export function msRemaining(challenge: Challenge): number {
  if (!challenge.endsAt) return 0;
  return Math.max(0, challenge.endsAt - Date.now());
}

/**
 * Friendly "in 2d 4h" / "ended" formatter.
 */
export function formatRemaining(ms: number): string {
  if (ms <= 0) return '—';
  const days = Math.floor(ms / DAY_MS);
  const hours = Math.floor((ms % DAY_MS) / 3_600_000);
  if (days > 0) return `${days}d ${hours}h`;
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}
