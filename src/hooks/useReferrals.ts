import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import { creditPendingReferrer } from '@/lib/referrals';
import type { Referral } from '@/types';

export interface UseReferralsReturn {
  referrals: Referral[];
  loading: boolean;
  error: Error | null;
}

/**
 * Subscribe to referrals where the current user is the REFERRER.
 * (The referred side is intentionally not exposed in the UI.)
 *
 * Side-effect: when a new uncredited referral arrives, this hook
 * automatically self-credits the reward on the referrer's own profile.
 */
export function useReferrals(uid: string | null): UseReferralsReturn {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!uid) {
      setReferrals([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const q = query(
      collection(db, COLLECTIONS.referrals),
      where('referrerUid', '==', uid)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as Referral)
          .sort((a, b) => b.createdAt - a.createdAt);
        setReferrals(list);
        setLoading(false);
        setError(null);

        // Auto-credit any pending rewards. Fire-and-forget; errors are non-fatal.
        const pending = list.filter((r) => !r.referrerCredited);
        if (pending.length > 0) {
          Promise.allSettled(
            pending.map((r) => creditPendingReferrer(uid, r))
          ).catch(() => { /* noop */ });
        }
      },
      (err) => {
        console.error('useReferrals error:', err);
        setError(err);
        setLoading(false);
      }
    );

    return unsub;
  }, [uid]);

  return { referrals, loading, error };
}
