import { useEffect, useMemo, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { LeaderboardEntry, UserProfile } from '@/types';

export interface UseLeaderboardReturn {
  entries: LeaderboardEntry[];
  /** Current user's rank within the leaderboard (1-indexed) */
  myRank: number | null;
  /** The entry ranked directly above the current user (their rival to beat) */
  rival: LeaderboardEntry | null;
  /** Gap in the active sort metric between user and their rival */
  gapToRival: number;
  /** Friend profiles keyed by uid — exposed so callers can reuse them */
  friendProfiles: Record<string, UserProfile>;
  loading: boolean;
}

export type LeaderboardSort = 'streak' | 'totalReps' | 'completedDays';

/**
 * Computed leaderboard from current user + friends' profiles.
 * Subscribes to each friend's profile so it stays live.
 */
export function useLeaderboard(
  myProfile: UserProfile | null,
  friendUids: string[],
  sortBy: LeaderboardSort = 'streak'
): UseLeaderboardReturn {
  const [friendProfiles, setFriendProfiles] = useState<Record<string, UserProfile>>({});
  const [loading, setLoading] = useState(friendUids.length > 0);

  // Subscribe to each friend's profile
  useEffect(() => {
    if (friendUids.length === 0) {
      setFriendProfiles({});
      setLoading(false);
      return;
    }

    setLoading(true);
    let loaded = 0;
    const unsubs = friendUids.map((uid) =>
      onSnapshot(
        doc(db, COLLECTIONS.users, uid),
        (snap) => {
          if (snap.exists()) {
            setFriendProfiles((prev) => ({ ...prev, [uid]: snap.data() as UserProfile }));
          }
          loaded++;
          if (loaded >= friendUids.length) setLoading(false);
        },
        (err) => {
          console.error('useLeaderboard friend snap err:', err);
          loaded++;
          if (loaded >= friendUids.length) setLoading(false);
        }
      )
    );

    return () => unsubs.forEach((u) => u());
    // Stringify to compare arrays by content
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [friendUids.join(',')]);

  return useMemo(() => {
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
        if (sortBy === 'streak') {
          if (b.streak !== a.streak) return b.streak - a.streak;
          return b.totalReps - a.totalReps;
        }
        if (sortBy === 'totalReps') return b.totalReps - a.totalReps;
        return b.completedDays - a.completedDays;
      })
      .map((entry, i) => ({ ...entry, rank: i + 1 }));

    const myRank = myProfile
      ? entries.find((e) => e.uid === myProfile.uid)?.rank ?? null
      : null;

    const myEntry = myProfile ? entries.find((e) => e.uid === myProfile.uid) : null;
    const rival = myRank && myRank > 1
      ? entries.find((e) => e.rank === myRank - 1) ?? null
      : null;

    let gapToRival = 0;
    if (rival && myEntry) {
      if (sortBy === 'streak') gapToRival = rival.streak - myEntry.streak;
      else if (sortBy === 'totalReps') gapToRival = rival.totalReps - myEntry.totalReps;
      else gapToRival = rival.completedDays - myEntry.completedDays;
    }

    return { entries, myRank, rival, gapToRival, friendProfiles, loading };
  }, [myProfile, friendProfiles, sortBy, loading]);
}
