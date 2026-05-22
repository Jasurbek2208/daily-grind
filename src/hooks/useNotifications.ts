import { useCallback, useEffect, useState } from 'react';
import {
  currentPermission,
  isNotificationSupported,
  requestPermission as askPermission,
  scheduleDailyReminder,
  cancelDailyReminder,
  type NotificationPermission
} from '@/lib/notifications';

interface UseNotificationsReturn {
  supported: boolean;
  permission: NotificationPermission;
  requestPermission: () => Promise<NotificationPermission>;
  scheduleReminder: (timeHHMM: string, title?: string, body?: string) => void;
  cancelReminder: () => void;
}

export function useNotifications(): UseNotificationsReturn {
  const supported = isNotificationSupported();
  const [permission, setPermission] = useState<NotificationPermission>(currentPermission());

  // Re-check on focus (user may change OS-level permission outside the tab)
  useEffect(() => {
    if (!supported) return;
    function refresh() {
      setPermission(currentPermission());
    }
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [supported]);

  const requestPermission = useCallback(async () => {
    const result = await askPermission();
    setPermission(result);
    return result;
  }, []);

  const scheduleReminder = useCallback((time: string, title?: string, body?: string) => {
    scheduleDailyReminder(time, title ?? "🏋️ Daily Grind", body);
  }, []);

  const cancelReminder = useCallback(() => {
    cancelDailyReminder();
  }, []);

  return { supported, permission, requestPermission, scheduleReminder, cancelReminder };
}
