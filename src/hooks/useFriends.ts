import { useEffect, useMemo, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import { otherUid } from '@/lib/friends';
import type { Friendship } from '@/types';

export interface UseFriendsReturn {
  /** All friendships involving the user (pending + accepted) */
  all: Friendship[];
  /** Accepted only */
  accepted: Friendship[];
  /** Pending requests RECEIVED (other user is the initiator) */
  incomingRequests: Friendship[];
  /** Pending requests SENT BY the user */
  outgoingRequests: Friendship[];
  /** UIDs of accepted friends */
  friendUids: string[];
  loading: boolean;
  error: Error | null;
}

/**
 * Subscribe to all friendships involving the current user.
 */
export function useFriends(uid: string | null): UseFriendsReturn {
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!uid) {
      setFriendships([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, COLLECTIONS.friendships),
      where('users', 'array-contains', uid)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const next = snap.docs.map((d) => d.data() as Friendship);
        setFriendships(next);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('useFriends error:', err);
        setError(err);
        setLoading(false);
      }
    );

    return unsub;
  }, [uid]);

  return useMemo(() => {
    const accepted = friendships.filter((f) => f.status === 'accepted');
    const incoming = friendships.filter(
      (f) => f.status === 'pending' && f.initiator !== uid
    );
    const outgoing = friendships.filter(
      (f) => f.status === 'pending' && f.initiator === uid
    );
    const friendUids = uid
      ? accepted.map((f) => otherUid(f, uid))
      : [];

    return {
      all: friendships,
      accepted,
      incomingRequests: incoming,
      outgoingRequests: outgoing,
      friendUids,
      loading,
      error
    };
  }, [friendships, uid, loading, error]);
}
