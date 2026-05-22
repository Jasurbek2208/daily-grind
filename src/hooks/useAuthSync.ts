import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

/**
 * Initializes the Firebase Auth listener.
 * Profile loading is now handled by useProfileSync (real-time).
 *
 * Mount this once at the top of the app tree.
 */
export function useAuthSync(): void {
  const init = useAuthStore((s) => s.init);

  useEffect(() => {
    const unsubscribe = init();
    return unsubscribe;
  }, [init]);
}
