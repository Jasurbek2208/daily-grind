import { useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';

/**
 * Subscribes to browser online/offline events and updates the UI store.
 * Also pushes a toast notification when status changes.
 */
export function useOnlineStatusEffect(): void {
  const setOnline = useUIStore((s) => s.setOnline);
  const pushToast = useUIStore((s) => s.pushToast);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      pushToast({
        message: 'Internet ulanish tiklandi',
        type: 'success',
        emoji: '🌐'
      });
    };

    const handleOffline = () => {
      setOnline(false);
      pushToast({
        message: "Internet yo'q — offline rejim",
        type: 'info',
        duration: 4000,
        emoji: '📵'
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnline, pushToast]);
}
