/**
 * Lightweight wrapper around the browser Notification API.
 * For in-app reminders only — does NOT use Firebase Cloud Messaging (FCM) since
 * push notifications require a backend (Cloud Function) to send messages.
 *
 * iOS Safari supports notifications only for installed PWAs (16.4+).
 */

export type NotificationPermission = 'default' | 'granted' | 'denied' | 'unsupported';

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function currentPermission(): NotificationPermission {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission as NotificationPermission;
}

export async function requestPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  const result = await Notification.requestPermission();
  return result as NotificationPermission;
}

interface ShowNotificationOptions {
  title: string;
  body: string;
  tag?: string;
  icon?: string;
  /** When user clicks, navigate to this URL (relative) */
  url?: string;
}

/**
 * Show a notification immediately. Returns false if permission missing.
 * For installed PWAs, this works even when app is hidden.
 */
export async function showNotification(opts: ShowNotificationOptions): Promise<boolean> {
  if (currentPermission() !== 'granted') return false;

  try {
    // Prefer the service worker registration for richer behavior (clicks, actions)
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(opts.title, {
        body: opts.body,
        tag: opts.tag,
        icon: opts.icon ?? '/icons/pwa-192x192.svg',
        badge: '/icons/pwa-192x192.svg',
        data: { url: opts.url ?? '/' }
      });
      return true;
    }
    new Notification(opts.title, {
      body: opts.body,
      tag: opts.tag,
      icon: opts.icon ?? '/icons/pwa-192x192.svg'
    });
    return true;
  } catch (err) {
    console.warn('Notification failed:', err);
    return false;
  }
}

// ─────────────────────────────────────────
// REMINDER SCHEDULER (in-tab only)
// ─────────────────────────────────────────

let reminderTimer: number | null = null;

/**
 * Schedule a one-shot in-tab reminder for the next occurrence of `HH:MM`.
 * If the time has already passed today, it schedules for tomorrow.
 *
 * Only fires while the app tab is open. For closed-app reminders, a
 * server-side push system (FCM + Cloud Function) is required.
 */
export function scheduleDailyReminder(
  timeHHMM: string,
  message: string,
  body = "Bugungi mashqlaringizni unutmang!"
): void {
  cancelDailyReminder();

  const match = /^(\d{1,2}):(\d{2})$/.exec(timeHHMM);
  if (!match) return;
  const hour = parseInt(match[1]!);
  const minute = parseInt(match[2]!);

  const now = new Date();
  const next = new Date();
  next.setHours(hour, minute, 0, 0);
  if (next.getTime() <= now.getTime()) {
    next.setDate(next.getDate() + 1);
  }

  const ms = next.getTime() - now.getTime();
  reminderTimer = window.setTimeout(() => {
    showNotification({
      title: message,
      body,
      tag: 'daily-reminder',
      url: '/'
    });
    // Re-schedule for tomorrow (recursion)
    scheduleDailyReminder(timeHHMM, message, body);
  }, ms);
}

export function cancelDailyReminder(): void {
  if (reminderTimer !== null) {
    clearTimeout(reminderTimer);
    reminderTimer = null;
  }
}
