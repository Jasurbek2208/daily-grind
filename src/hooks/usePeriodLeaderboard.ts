import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { FriendActivity, LeaderboardEntry, UserProfile } from '@/types';

export type LeaderboardPeriod = 'week' | 'month' | 'all';
export type PeriodSort = 'totalReps' | 'completedDays';

interface UsePeriodLeaderboardArgs {
  myProfile: UserProfile | null;
  friendProfiles: Record<string, UserProfile>;
  period: LeaderboardPeriod;
  sortBy: PeriodSort;
}

interface UsePeriodLeaderboardReturn {
  entries: LeaderboardEntry[];
  loading: boolean;
}

const DAY_MS = 86_400_000;

/**
 * Period-restricted leaderboard derived from the public `activities` collection.
 *   - 'all'  → sum `completed_day` activities ever (denormalised via UserProfile.stats)
 *   - 'week' → activities in last 7 days only
 *   - 'month' → activities in last 30 days only
 *
 * For week/month, `streak` is not meaningful, so callers should restrict
 * sort options to `totalReps` and `completedDays`.
 */
export function usePeriodLeaderboard({
  myProfile,
  friendProfiles,
  period,
  sortBy
}: UsePeriodLeaderboardArgs): UsePeriodLeaderboardReturn {
  const uids = useMemo(() => {
    const arr: string[] = [];
    if (myProfile) arr.push(myProfile.uid);
    for (const p of Object.values(friendProfiles)) arr.push(p.uid);
    return arr;
  }, [myProfile, friendProfiles]);

  const [activities, setActivities] = useState<FriendActivity[]>([]);
  const [loading, setLoading] = useState(period !== 'all');

  // Only subscribe to activities when period restricts the window
  useEffect(() => {
    if (period === 'all' || uids.length === 0) {
      setActivities([]);
      setLoading(false);
      return;
    }
    const slice = uids.slice(0, 30); // Firestore `in` cap
    setLoading(true);
    const q = query(
      collection(db, COLLECTIONS.activities),
      where('userId', 'in', slice),
      where('type', '==', 'completed_day')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setActivities(snap.docs.map((d) => d.data() as FriendActivity));
        setLoading(false);
      },
      (err) => {
        console.error('usePeriodLeaderboard error:', err);
        setLoading(false);
      }
    );
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, uids.join(',')]);

  return useMemo(() => {
    if (period === 'all') {
      // All-time: use denormalised stats
      const profiles: UserProfile[] = [
        ...(myProfile ? [myProfile] : []),
        ...Object.values(friendProfiles)
      ];
      const entries: LeaderboardEntry[] = profiles
        .map((p) => ({
          uid: p.uid,
          displayName: p.displayName,
          photoURL: p.photoURL,
          totalReps: p.stats?.totalReps ?? 0,
          completedDays: p.stats?.totalCompletedDays ?? 0,
          streak: p.stats?.currentStreak ?? 0,
          rank: 0
        }))
        .sort((a, b) => {
          if (sortBy === 'totalReps') return b.totalReps - a.totalReps;
          return b.completedDays - a.completedDays;
        })
        .map((e, i) => ({ ...e, rank: i + 1 }));
      return { entries, loading: false };
    }

    const windowDays = period === 'week' ? 7 : 30;
    const cutoff = Date.now() - windowDays * DAY_MS;

    // Aggregate per-user from completed_day activities in window
    const byUid = new Map<string, { reps: number; days: Set<string> }>();
    for (const a of activities) {
      if (a.timestamp < cutoff) continue;
      const dayKey = new Date(a.timestamp).toISOString().slice(0, 10);
      const bucket = byUid.get(a.userId) ?? { reps: 0, days: new Set<string>() };
      bucket.reps += a.data?.totalReps ?? 0;
      bucket.days.add(dayKey);
      byUid.set(a.userId, bucket);
    }

    const profiles: UserProfile[] = [
      ...(myProfile ? [myProfile] : []),
      ...Object.values(friendProfiles)
    ];

    const entries: LeaderboardEntry[] = profiles
      .map((p) => {
        const agg = byUid.get(p.uid);
        return {
          uid: p.uid,
          displayName: p.displayName,
          photoURL: p.photoURL,
          totalReps: agg?.reps ?? 0,
          completedDays: agg?.days.size ?? 0,
          streak: p.stats?.currentStreak ?? 0,
          rank: 0
        };
      })
      .sort((a, b) => {
        if (sortBy === 'totalReps') return b.totalReps - a.totalReps;
        return b.completedDays - a.completedDays;
      })
      .map((e, i) => ({ ...e, rank: i + 1 }));

    return { entries, loading };
  }, [activities, myProfile, friendProfiles, period, sortBy, loading]);
}
