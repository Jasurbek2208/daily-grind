import type { ExerciseId, UserProfile } from '@/types';
import type { TFunction } from 'i18next';

export type AchievementCategory = 'streak' | 'reps' | 'days' | 'exercise' | 'social' | 'misc';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  xp: number;
  category: AchievementCategory;
  /** Predicate returns the CURRENT value vs target — used for progress bars */
  progress: (ctx: AchievementContext) => { current: number; target: number };
}

export interface AchievementContext {
  currentStreak: number;
  bestStreak: number;
  totalReps: number;
  totalCompletedDays: number;
  totalActiveDays: number;
  perExercise: Partial<Record<ExerciseId, { totalReps: number; bestDay: number; daysCompleted: number; daysActive: number }>>;
  friendsCount: number;
  /** Whether all 7 exercises were completed in any single day */
  hasAllSeven: boolean;
  /** Whether user has set a custom food entry */
  hasCustomFood: boolean;
  profile: UserProfile;
}

// Helper to safely read per-exercise stat
const ex = (ctx: AchievementContext, id: ExerciseId, field: 'totalReps' | 'bestDay') =>
  ctx.perExercise[id]?.[field] ?? 0;

/**
 * Achievement definitions. `title` and `description` are English defaults;
 * use `getAchievementTitle(t, id)` / `getAchievementDescription(t, id)` for translated strings.
 */
export const ACHIEVEMENTS: AchievementDef[] = [
  // ─── STREAK ───
  { id: 'streak_3', title: 'First Steps', description: '3 days in a row', emoji: '🌱', xp: 50, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 3 }) },
  { id: 'streak_7', title: 'One Week!', description: '7-day streak', emoji: '🔥', xp: 100, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 7 }) },
  { id: 'streak_14', title: 'Two Weeks', description: '14 days in a row', emoji: '⚡', xp: 200, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 14 }) },
  { id: 'streak_30', title: 'Month Champion', description: '30 days in a row', emoji: '👑', xp: 500, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 30 }) },
  { id: 'streak_100', title: 'Legend', description: '100 days in a row', emoji: '🏆', xp: 2000, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 100 }) },

  // ─── TOTAL REPS ───
  { id: 'reps_1k', title: '1K Club', description: '1,000 total reps', emoji: '💯', xp: 100, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 1000 }) },
  { id: 'reps_5k', title: '5K Beast', description: '5,000 total reps', emoji: '💪', xp: 200, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 5000 }) },
  { id: 'reps_10k', title: 'Ten Thousand', description: '10,000 total reps', emoji: '🦾', xp: 500, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 10000 }) },
  { id: 'reps_50k', title: '50K Monster', description: '50,000 total reps', emoji: '🦍', xp: 1500, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 50000 }) },

  // ─── DAY COMPLETION ───
  { id: 'day_1', title: 'First Step', description: 'First completed day', emoji: '✨', xp: 50, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 1 }) },
  { id: 'day_10', title: 'Consistent', description: '10 completed days', emoji: '📅', xp: 150, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 10 }) },
  { id: 'day_30', title: 'One Month', description: '30 completed days', emoji: '🌙', xp: 300, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 30 }) },
  { id: 'day_100', title: '100 Club', description: '100 completed days', emoji: '💎', xp: 1000, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 100 }) },

  // ─── PER-EXERCISE ───
  { id: 'pushup_100', title: 'Push-up 100', description: '100 push-ups in one day', emoji: '💪', xp: 100, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'bestDay'), target: 100 }) },
  { id: 'pushup_200', title: 'Push-up 200', description: '200 push-ups in one day', emoji: '💪', xp: 300, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'bestDay'), target: 200 }) },
  { id: 'squat_100', title: 'Squat 100', description: '100 squats in one day', emoji: '🦵', xp: 100, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'squat', 'bestDay'), target: 100 }) },
  { id: 'situp_100', title: 'Sit-up 100', description: '100 sit-ups in one day', emoji: '🔥', xp: 100, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'situp', 'bestDay'), target: 100 }) },
  { id: 'all_seven', title: 'Seven Stars', description: 'All 7 exercises in one day', emoji: '⭐', xp: 200, category: 'exercise',
    progress: (c) => ({ current: c.hasAllSeven ? 1 : 0, target: 1 }) },

  // ─── SOCIAL ───
  { id: 'first_friend', title: 'First Friend', description: 'Added your first friend', emoji: '🤝', xp: 100, category: 'social',
    progress: (c) => ({ current: c.friendsCount, target: 1 }) },
  { id: 'friends_5', title: 'Squad', description: '5 friends', emoji: '👥', xp: 200, category: 'social',
    progress: (c) => ({ current: c.friendsCount, target: 5 }) },

  // ─── MISC ───
  { id: 'custom_food', title: 'Home Cook', description: 'Added a custom food entry', emoji: '🍳', xp: 50, category: 'misc',
    progress: (c) => ({ current: c.hasCustomFood ? 1 : 0, target: 1 }) }
];

export const ACHIEVEMENT_CATEGORIES: { id: AchievementCategory; emoji: string }[] = [
  { id: 'streak',   emoji: '🔥' },
  { id: 'reps',     emoji: '💪' },
  { id: 'days',     emoji: '📅' },
  { id: 'exercise', emoji: '🏋️' },
  { id: 'social',   emoji: '👥' },
  { id: 'misc',     emoji: '✨' }
];

// ─────────────────────────────────────────
// i18n helpers
// ─────────────────────────────────────────

export function getAchievementTitle(t: TFunction, id: string): string {
  return t(`achievement.items.${id}.title`, { defaultValue: id });
}

export function getAchievementDescription(t: TFunction, id: string): string {
  return t(`achievement.items.${id}.desc`, { defaultValue: '' });
}

export function getAchievementCategoryLabel(t: TFunction, cat: AchievementCategory): string {
  return t(`profile.achievements.categories.${cat}`);
}
