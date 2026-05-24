import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { UserProfile } from '@/types';

interface UseFriendProfileReturn {
  profile: UserProfile | null;
  loading: boolean;
  error: Error | null;
}

/**
 * Live-subscribe to a single user's profile.
 * Returns null while loading or if uid is null.
 */
export function useFriendProfile(uid: string | null): UseFriendProfileReturn {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(Boolean(uid));
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!uid) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = onSnapshot(
      doc(db, COLLECTIONS.users, uid),
      (snap) => {
        setProfile(snap.exists() ? (snap.data() as UserProfile) : null);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('useFriendProfile error:', err);
        setError(err);
        setLoading(false);
      }
    );
    return unsub;
  }, [uid]);

  return { profile, loading, error };
}
