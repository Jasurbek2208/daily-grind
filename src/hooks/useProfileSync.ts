import { useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import type { UserProfile } from '@/types';

/**
 * Real-time subscription to the user's profile document.
 * Replaces the one-shot fetch in useAuthSync.
 *
 * Benefits:
 *  - Settings changed in another tab/device reflect immediately
 *  - Profile-related counters (streak, xp) update live
 *  - Onboarding completes automatically when create() writes the doc
 */
export function useProfileSync(): void {
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const setProfile = useUserStore((s) => s.setProfile);
  const setLoading = useUserStore((s) => s.setLoading);

  useEffect(() => {
    if (!initialized) return;

    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const ref = doc(db, COLLECTIONS.users, user.uid);

    let firstSnapshot = true;
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setProfile(snap.exists() ? (snap.data() as UserProfile) : null);
        if (firstSnapshot) {
          setLoading(false);
          firstSnapshot = false;
        }
      },
      (err) => {
        console.error('useProfileSync error:', err);
        setLoading(false);
      }
    );

    return unsub;
  }, [user, initialized, setProfile, setLoading]);
}
