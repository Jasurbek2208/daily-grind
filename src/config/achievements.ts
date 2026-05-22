import type { ExerciseId, UserProfile } from '@/types';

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

export const ACHIEVEMENTS: AchievementDef[] = [
  // ─── STREAK ───
  {
    id: 'streak_3', title: 'Boshlanish', description: '3 kun ketma-ket',
    emoji: '🌱', xp: 50, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 3 })
  },
  {
    id: 'streak_7', title: 'Bir hafta!', description: '7 kun ketma-ket',
    emoji: '🔥', xp: 100, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 7 })
  },
  {
    id: 'streak_14', title: 'Ikki hafta', description: '14 kun ketma-ket',
    emoji: '⚡', xp: 200, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 14 })
  },
  {
    id: 'streak_30', title: 'Oy chempioni', description: '30 kun ketma-ket',
    emoji: '👑', xp: 500, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 30 })
  },
  {
    id: 'streak_100', title: 'Afsona', description: '100 kun ketma-ket',
    emoji: '🏆', xp: 2000, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 100 })
  },

  // ─── TOTAL REPS ───
  {
    id: 'reps_1k', title: '1K club', description: '1,000 ta mashq',
    emoji: '💯', xp: 100, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 1000 })
  },
  {
    id: 'reps_5k', title: '5K beast', description: '5,000 ta mashq',
    emoji: '💪', xp: 200, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 5000 })
  },
  {
    id: 'reps_10k', title: 'Ten thousand', description: '10,000 ta mashq',
    emoji: '🦾', xp: 500, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 10000 })
  },
  {
    id: 'reps_50k', title: '50K monster', description: '50,000 ta mashq',
    emoji: '🦍', xp: 1500, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 50000 })
  },

  // ─── DAY COMPLETION ───
  {
    id: 'day_1', title: 'Birinchi qadam', description: 'Birinchi tugatilgan kun',
    emoji: '✨', xp: 50, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 1 })
  },
  {
    id: 'day_10', title: 'Davomli', description: '10 ta tugatilgan kun',
    emoji: '📅', xp: 150, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 10 })
  },
  {
    id: 'day_30', title: 'Bir oylik', description: '30 ta tugatilgan kun',
    emoji: '🌙', xp: 300, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 30 })
  },
  {
    id: 'day_100', title: '100 club', description: '100 ta tugatilgan kun',
    emoji: '💎', xp: 1000, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 100 })
  },

  // ─── PER-EXERCISE ───
  {
    id: 'pushup_100', title: 'Push-up 100', description: '100 ta pushup bir kunda',
    emoji: '💪', xp: 100, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'bestDay'), target: 100 })
  },
  {
    id: 'pushup_200', title: 'Push-up 200', description: '200 ta pushup bir kunda',
    emoji: '💪', xp: 300, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'bestDay'), target: 200 })
  },
  {
    id: 'squat_100', title: 'Squat 100', description: '100 ta squat bir kunda',
    emoji: '🦵', xp: 100, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'squat', 'bestDay'), target: 100 })
  },
  {
    id: 'situp_100', title: 'Sit-up 100', description: '100 ta sit-up bir kunda',
    emoji: '🔥', xp: 100, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'situp', 'bestDay'), target: 100 })
  },
  {
    id: 'all_seven', title: 'Yetti yulduz', description: 'Bir kunda 7 ta mashq',
    emoji: '⭐', xp: 200, category: 'exercise',
    progress: (c) => ({ current: c.hasAllSeven ? 1 : 0, target: 1 })
  },

  // ─── SOCIAL ───
  {
    id: 'first_friend', title: "Birinchi do'st", description: "Birinchi do'st qo'shildi",
    emoji: '🤝', xp: 100, category: 'social',
    progress: (c) => ({ current: c.friendsCount, target: 1 })
  },
  {
    id: 'friends_5', title: "Jamoa", description: "5 ta do'st",
    emoji: '👥', xp: 200, category: 'social',
    progress: (c) => ({ current: c.friendsCount, target: 5 })
  },

  // ─── MISC ───
  {
    id: 'custom_food', title: 'Oshpaz', description: "Maxsus ovqat qo'shildi",
    emoji: '🍳', xp: 50, category: 'misc',
    progress: (c) => ({ current: c.hasCustomFood ? 1 : 0, target: 1 })
  }
];

export const ACHIEVEMENT_CATEGORIES: { id: AchievementCategory; label: string; emoji: string }[] = [
  { id: 'streak',   label: 'Streak',    emoji: '🔥' },
  { id: 'reps',     label: 'Reps',      emoji: '💪' },
  { id: 'days',     label: 'Kunlar',    emoji: '📅' },
  { id: 'exercise', label: 'Mashqlar',  emoji: '🏋️' },
  { id: 'social',   label: "Do'stlar",  emoji: '👥' },
  { id: 'misc',     label: 'Boshqa',    emoji: '✨' }
];
