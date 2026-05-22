import { format, startOfWeek, endOfWeek, subDays, parseISO, differenceInDays } from 'date-fns';

/** YYYY-MM-DD for a given Date (defaults to today) */
export function toDateKey(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}

/** Parse YYYY-MM-DD to local Date at midnight */
export function fromDateKey(key: string): Date {
  return parseISO(key + 'T00:00:00');
}

/** Get last N day keys (oldest first) including today */
export function lastNDays(n: number): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(toDateKey(subDays(new Date(), i)));
  }
  return days;
}

/** Day-of-week as short Uzbek (Du, Se, Ch...) */
export function shortDay(date: Date | string): string {
  const d = typeof date === 'string' ? fromDateKey(date) : date;
  return ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'][d.getDay()]!;
}

/** Full day name in Uzbek */
export function fullDay(date: Date | string): string {
  const d = typeof date === 'string' ? fromDateKey(date) : date;
  return [
    'Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba',
    'Payshanba', 'Juma', 'Shanba'
  ][d.getDay()]!;
}

/** Week id (e.g. "week_2026_03") for leaderboards */
export function weekId(date: Date = new Date()): string {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  return `week_${format(start, 'yyyy_ww')}`;
}

/** Month id (e.g. "month_2026_01") */
export function monthId(date: Date = new Date()): string {
  return `month_${format(date, 'yyyy_MM')}`;
}

/** Week boundary keys */
export function currentWeekRange(): { start: string; end: string } {
  const now = new Date();
  return {
    start: toDateKey(startOfWeek(now, { weekStartsOn: 1 })),
    end: toDateKey(endOfWeek(now, { weekStartsOn: 1 }))
  };
}

/** How many days since a given key */
export function daysSince(key: string): number {
  return differenceInDays(new Date(), fromDateKey(key));
}

/** Human readable relative time */
export function relativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const min = Math.floor(diff / 60000);
  const hr = Math.floor(diff / 3600000);
  const day = Math.floor(diff / 86400000);
  if (min < 1) return 'hozir';
  if (min < 60) return `${min} daqiqa oldin`;
  if (hr < 24) return `${hr} soat oldin`;
  if (day < 7) return `${day} kun oldin`;
  return format(new Date(timestamp), 'd MMM');
}
