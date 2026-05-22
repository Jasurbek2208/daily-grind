import { useEffect, useState } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  limit as firestoreLimit,
  onSnapshot
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { FriendActivity } from '@/types';

interface UseActivityFeedReturn {
  activities: FriendActivity[];
  loading: boolean;
  error: Error | null;
}

/**
 * Subscribes to friends' activities (and the user's own).
 * Limits to 30 most recent.
 */
export function useActivityFeed(
  myUid: string | null,
  friendUids: string[]
): UseActivityFeedReturn {
  const [activities, setActivities] = useState<FriendActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!myUid) {
      setActivities([]);
      setLoading(false);
      return;
    }

    // Build list of UIDs to include in feed (self + friends)
    // Firestore `in` query supports max 30 values; we keep self + up to 29 friends.
    const uids = [myUid, ...friendUids.slice(0, 29)];

    setLoading(true);
    const q = query(
      collection(db, COLLECTIONS.activities),
      where('userId', 'in', uids),
      orderBy('timestamp', 'desc'),
      firestoreLimit(30)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setActivities(snap.docs.map((d) => d.data() as FriendActivity));
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('useActivityFeed error:', err);
        setError(err);
        setLoading(false);
      }
    );

    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myUid, friendUids.join(',')]);

  return { activities, loading, error };
}
