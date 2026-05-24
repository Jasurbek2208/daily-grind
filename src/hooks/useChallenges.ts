import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { Challenge } from '@/types';

export interface UseChallengesReturn {
  all: Challenge[];
  active: Challenge[];
  /** Pending challenges where I'm the recipient */
  incoming: Challenge[];
  /** Pending challenges I sent */
  outgoing: Challenge[];
  /** Completed challenges (still in Firestore until dismissed) */
  completed: Challenge[];
  loading: boolean;
  error: Error | null;
}

/**
 * Subscribe to all challenges involving the current user.
 * No date-range filtering here — that's a UI concern.
 */
export function useChallenges(uid: string | null): UseChallengesReturn {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!uid) {
      setChallenges([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, COLLECTIONS.challenges),
      where('users', 'array-contains', uid)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setChallenges(snap.docs.map((d) => d.data() as Challenge));
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('useChallenges error:', err);
        setError(err);
        setLoading(false);
      }
    );
    return unsub;
  }, [uid]);

  return useMemo(() => {
    const sorted = [...challenges].sort((a, b) => b.updatedAt - a.updatedAt);
    return {
      all: sorted,
      active: sorted.filter((c) => c.status === 'active'),
      incoming: sorted.filter((c) => c.status === 'pending' && c.toUid === uid),
      outgoing: sorted.filter((c) => c.status === 'pending' && c.fromUid === uid),
      completed: sorted.filter((c) => c.status === 'completed' || c.status === 'declined'),
      loading,
      error
    };
  }, [challenges, uid, loading, error]);
}
