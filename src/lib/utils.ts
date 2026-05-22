import { clsx, type ClassValue } from 'clsx';

/** Combine class names safely */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/** Clamp number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Generate a short random id */
export function nanoId(length = 10): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/** Format number with thousand separator */
export function formatNumber(n: number): string {
  return n.toLocaleString('uz-UZ').replace(/,/g, ' ');
}

/** Calculate XP needed for a given level. Level 1 = 0 xp. */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  // Quadratic curve: each level needs more xp
  return Math.floor(100 * Math.pow(level - 1, 1.6));
}

/** Get level from total XP */
export function levelFromXp(xp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  return level;
}

/** XP progress within current level [0..1] */
export function xpProgress(xp: number): { level: number; current: number; needed: number; percent: number } {
  const level = levelFromXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const current = xp - base;
  const needed = next - base;
  return {
    level,
    current,
    needed,
    percent: needed > 0 ? clamp(current / needed, 0, 1) : 1
  };
}

/** Stable sort by multiple keys */
export function sortBy<T>(arr: T[], ...keys: ((item: T) => number | string)[]): T[] {
  return [...arr].sort((a, b) => {
    for (const key of keys) {
      const ka = key(a);
      const kb = key(b);
      if (ka < kb) return -1;
      if (ka > kb) return 1;
    }
    return 0;
  });
}

/** Debounce function calls */
export function debounce<T extends (...args: never[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/** Sleep helper */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
