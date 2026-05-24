import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import { ACHIEVEMENTS, type AchievementContext, type AchievementDef } from '@/config/achievements';
import { EXERCISES } from '@/config/exercises';
import type { Achievement, DayLog } from '@/types';

export interface AchievementStatus {
  def: AchievementDef;
  /** Stored unlock record (null if still locked) */
  unlocked: Achievement | null;
  /** Current progress towards the target */
  current: number;
  target: number;
  /** 0–1 ratio */
  ratio: number;
  /** Available right now (predicate true) */
  available: boolean;
}

/**
 * Build the full achievement status list from current context + saved unlocks.
 */
export function buildAchievementStatuses(
  ctx: AchievementContext,
  saved: Record<string, Achievement>
): AchievementStatus[] {
  return ACHIEVEMENTS.map((def) => {
    const { current, target } = def.progress(ctx);
    const ratio = target > 0 ? Math.min(current / target, 1) : 0;
    const available = current >= target;
    const unlocked = saved[def.id] ?? null;
    return { def, unlocked, current, target, ratio, available };
  });
}

/** Detect which achievements have just become unlocked (available but not yet saved) */
export function detectNewUnlocks(statuses: AchievementStatus[]): AchievementStatus[] {
  return statuses.filter((s) => s.available && !s.unlocked);
}

/** Persist a new unlock to Firestore. No-op if the doc already exists,
 * so we never overwrite `unlockedAt` for a previously earned achievement. */
export async function persistUnlock(uid: string, def: AchievementDef): Promise<void> {
  const ref = doc(db, COLLECTIONS.achievements(uid), def.id);
  const existing = await getDoc(ref);
  if (existing.exists()) return;
  await setDoc(ref, {
    id: def.id,
    title: def.title,
    description: def.description,
    emoji: def.emoji,
    xp: def.xp,
    category: def.category,
    unlockedAt: Date.now(),
    _serverUnlockedAt: serverTimestamp()
  });
}

/** Check whether the day log has all 7 exercises completed */
export function dayHasAllSeven(log: DayLog | null | undefined): boolean {
  if (!log?.exercises) return false;
  return EXERCISES.every((ex) => (log.exercises[ex.id] ?? 0) >= ex.target);
}

/**
 * Compute total XP from stats + unlocked achievement bonuses.
 */
export function computeTotalXp(
  stats: { totalReps: number; totalCompletedDays: number; bestStreak: number },
  unlockedAchievements: Achievement[]
): number {
  let xp = 0;
  xp += Math.floor(stats.totalReps * 0.1); // 10 reps = 1 XP
  xp += stats.totalCompletedDays * 100;     // 100 XP per completed day
  xp += stats.bestStreak * 20;              // 20 XP per best-streak day
  xp += unlockedAchievements.reduce((sum, a) => sum + (a.xp ?? 0), 0);
  return xp;
}
