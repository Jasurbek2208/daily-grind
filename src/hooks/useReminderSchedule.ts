import { useEffect } from 'react';
import { useUserStore } from '@/store/userStore';
import {
  cancelDailyReminder,
  currentPermission,
  scheduleDailyReminder
} from '@/lib/notifications';

/**
 * Reads `profile.settings.notifications` + `reminderTime` and schedules
 * the in-tab reminder automatically when the user opens the app.
 */
export function useReminderSchedule() {
  const profile = useUserStore((s) => s.profile);

  useEffect(() => {
    if (!profile) return;
    const enabled = profile.settings.notifications;
    const time = profile.settings.reminderTime ?? '20:00';

    if (enabled && currentPermission() === 'granted') {
      scheduleDailyReminder(time, '🏋️ Daily Grind');
    } else {
      cancelDailyReminder();
    }

    return () => cancelDailyReminder();
  }, [profile?.settings.notifications, profile?.settings.reminderTime]);
}
