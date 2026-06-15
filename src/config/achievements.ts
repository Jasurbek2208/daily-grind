import type { ExerciseId, UserProfile } from '@/types';
import type { TFunction } from 'i18next';

export type AchievementCategory =
  | 'streak'
  | 'reps'
  | 'days'
  | 'exercise'
  | 'nutrition'
  | 'social'
  | 'referral'
  | 'duel'
  | 'misc';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  xp: number;
  category: AchievementCategory;
  /** Predicate returns the CURRENT value vs target — used for progress bars */
  progress: (ctx: AchievementContext) => { current: number; target: number };
  /** Hidden achievement — title/description/progress are masked until unlocked */
  secret?: boolean;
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

  // ── Referral ──────────────────────────────
  /** How many people the user has referred (credited referrals) */
  referralCount: number;
  /** Whether the user joined via someone else's referral link */
  hasJoinedViaReferral: boolean;

  // ── Duels / Challenges ────────────────────
  /** Total completed duels (status === 'completed') */
  duelTotal: number;
  /** Total duel wins */
  duelWins: number;
  /** Current consecutive win streak (most-recent completed first) */
  duelWinStreak: number;

  // ── Interactive / Misc ────────────────────
  /** Completed any day before 08:00 local time */
  hasEarlyBird: boolean;
  /** Completed any day at or after 22:00 local time */
  hasNightOwl: boolean;
  /** Any day with ≥ 2× default target for pushup, squat AND situp */
  hasDoubleDown: boolean;
  /** Any gap of ≥ 7 days between consecutive active days (comeback) */
  hasComeback: boolean;
  /** Lifetime points earned (from profile) */
  totalPointsEarned: number;

  // ── Nutrition ─────────────────────────────
  /** Total days the protein target was reached */
  proteinDaysMet: number;
  /** Consecutive days protein target met (ending today/yesterday) */
  proteinStreak: number;
  /** Highest single-day protein (g) */
  bestProteinDay: number;
  /** Days with at least one food entry logged */
  nutritionDaysLogged: number;
  /** Days where the workout was completed AND protein target met */
  perfectDays: number;

  // ── Secret / hidden ───────────────────────
  /** Completed a workout between 00:00 and 00:59 local time */
  hasMidnight: boolean;
  /** Completed both Saturday and Sunday in the same week */
  hasWeekendWarrior: boolean;
  /** Highest single-day total reps across all exercises */
  maxRepsInDay: number;
}

// Helper to safely read per-exercise stat
const ex = (ctx: AchievementContext, id: ExerciseId, field: 'totalReps' | 'bestDay') =>
  ctx.perExercise[id]?.[field] ?? 0;

/**
 * Achievement definitions. `title` and `description` are English defaults;
 * use `getAchievementTitle(t, id)` / `getAchievementDescription(t, id)` for translated strings.
 */
export const ACHIEVEMENTS: AchievementDef[] = [
  // ─── STREAK (current) ───
  { id: 'streak_3', title: 'First Steps', description: '3 days in a row', emoji: '🌱', xp: 50, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 3 }) },
  { id: 'streak_7', title: 'One Week!', description: '7-day streak', emoji: '🔥', xp: 100, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 7 }) },
  { id: 'streak_14', title: 'Two Weeks', description: '14 days in a row', emoji: '⚡', xp: 200, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 14 }) },
  { id: 'streak_21', title: 'Habit Formed', description: '21 days in a row', emoji: '🌟', xp: 300, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 21 }) },
  { id: 'streak_30', title: 'Month Champion', description: '30 days in a row', emoji: '👑', xp: 500, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 30 }) },
  { id: 'streak_50', title: 'Iron Will', description: '50 days in a row', emoji: '🛡️', xp: 800, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 50 }) },
  { id: 'streak_100', title: 'Legend', description: '100 days in a row', emoji: '🏆', xp: 2000, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 100 }) },
  { id: 'streak_200', title: 'Unstoppable', description: '200 days in a row', emoji: '🚀', xp: 3500, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 200 }) },
  { id: 'streak_365', title: 'One Year Strong', description: '365 days in a row', emoji: '🌞', xp: 7500, category: 'streak',
    progress: (c) => ({ current: c.currentStreak, target: 365 }) },

  // ─── STREAK (best ever) ───
  { id: 'best_streak_30', title: 'Personal Best', description: 'Best streak hit 30', emoji: '🥇', xp: 250, category: 'streak',
    progress: (c) => ({ current: c.bestStreak, target: 30 }) },
  { id: 'best_streak_60', title: 'Streak Master', description: 'Best streak hit 60', emoji: '🎖️', xp: 600, category: 'streak',
    progress: (c) => ({ current: c.bestStreak, target: 60 }) },

  // ─── TOTAL REPS ───
  { id: 'reps_100', title: 'Getting Started', description: '100 total reps', emoji: '🐣', xp: 30, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 100 }) },
  { id: 'reps_500', title: 'Warming Up', description: '500 total reps', emoji: '🔆', xp: 50, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 500 }) },
  { id: 'reps_1k', title: '1K Club', description: '1,000 total reps', emoji: '💯', xp: 100, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 1000 }) },
  { id: 'reps_5k', title: '5K Beast', description: '5,000 total reps', emoji: '💪', xp: 200, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 5000 }) },
  { id: 'reps_10k', title: 'Ten Thousand', description: '10,000 total reps', emoji: '🦾', xp: 500, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 10000 }) },
  { id: 'reps_25k', title: 'Iron Forge', description: '25,000 total reps', emoji: '⚒️', xp: 900, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 25000 }) },
  { id: 'reps_50k', title: '50K Monster', description: '50,000 total reps', emoji: '🦍', xp: 1500, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 50000 }) },
  { id: 'reps_100k', title: 'Six Figures', description: '100,000 total reps', emoji: '💠', xp: 3000, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 100000 }) },
  { id: 'reps_250k', title: 'Quarter Million', description: '250,000 total reps', emoji: '🌌', xp: 7000, category: 'reps',
    progress: (c) => ({ current: c.totalReps, target: 250000 }) },

  // ─── DAY COMPLETION ───
  { id: 'day_1', title: 'First Step', description: 'First completed day', emoji: '✨', xp: 50, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 1 }) },
  { id: 'day_5', title: 'Working On It', description: '5 completed days', emoji: '🌤️', xp: 80, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 5 }) },
  { id: 'day_10', title: 'Consistent', description: '10 completed days', emoji: '📅', xp: 150, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 10 }) },
  { id: 'day_30', title: 'One Month', description: '30 completed days', emoji: '🌙', xp: 300, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 30 }) },
  { id: 'day_50', title: 'Steady Climber', description: '50 completed days', emoji: '🏔️', xp: 500, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 50 }) },
  { id: 'day_100', title: '100 Club', description: '100 completed days', emoji: '💎', xp: 1000, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 100 }) },
  { id: 'day_200', title: 'Dedication', description: '200 completed days', emoji: '🪨', xp: 2200, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 200 }) },
  { id: 'day_365', title: 'A Full Year', description: '365 completed days', emoji: '🎂', xp: 5000, category: 'days',
    progress: (c) => ({ current: c.totalCompletedDays, target: 365 }) },

  // ─── ACTIVE DAYS (any reps logged) ───
  { id: 'active_7', title: 'Showing Up', description: '7 active days', emoji: '👋', xp: 40, category: 'days',
    progress: (c) => ({ current: c.totalActiveDays, target: 7 }) },
  { id: 'active_30', title: 'Regular', description: '30 active days', emoji: '🗓️', xp: 200, category: 'days',
    progress: (c) => ({ current: c.totalActiveDays, target: 30 }) },
  { id: 'active_100', title: 'Lifestyle', description: '100 active days', emoji: '♻️', xp: 700, category: 'days',
    progress: (c) => ({ current: c.totalActiveDays, target: 100 }) },

  // ─── PER-EXERCISE: PUSH-UPS ───
  { id: 'pushup_50', title: 'Push-up 50', description: '50 push-ups in one day', emoji: '💪', xp: 50, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'bestDay'), target: 50 }) },
  { id: 'pushup_100', title: 'Push-up 100', description: '100 push-ups in one day', emoji: '💪', xp: 100, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'bestDay'), target: 100 }) },
  { id: 'pushup_200', title: 'Push-up 200', description: '200 push-ups in one day', emoji: '💪', xp: 300, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'bestDay'), target: 200 }) },
  { id: 'pushup_500', title: 'Push-up 500', description: '500 push-ups in one day', emoji: '💪', xp: 1200, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'bestDay'), target: 500 }) },
  { id: 'pushup_total_1k', title: 'Push-up Pro', description: '1,000 total push-ups', emoji: '🥊', xp: 200, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'totalReps'), target: 1000 }) },
  { id: 'pushup_total_10k', title: 'Push-up Master', description: '10,000 total push-ups', emoji: '🥋', xp: 1000, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'pushup', 'totalReps'), target: 10000 }) },

  // ─── PER-EXERCISE: SQUATS ───
  { id: 'squat_50', title: 'Squat 50', description: '50 squats in one day', emoji: '🦵', xp: 50, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'squat', 'bestDay'), target: 50 }) },
  { id: 'squat_100', title: 'Squat 100', description: '100 squats in one day', emoji: '🦵', xp: 100, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'squat', 'bestDay'), target: 100 }) },
  { id: 'squat_200', title: 'Squat 200', description: '200 squats in one day', emoji: '🦵', xp: 300, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'squat', 'bestDay'), target: 200 }) },
  { id: 'squat_500', title: 'Squat Beast', description: '500 squats in one day', emoji: '🦵', xp: 1200, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'squat', 'bestDay'), target: 500 }) },
  { id: 'squat_total_1k', title: 'Squat Pro', description: '1,000 total squats', emoji: '🏋️', xp: 200, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'squat', 'totalReps'), target: 1000 }) },
  { id: 'squat_total_10k', title: 'Squat Master', description: '10,000 total squats', emoji: '🏋️‍♀️', xp: 1000, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'squat', 'totalReps'), target: 10000 }) },

  // ─── PER-EXERCISE: SIT-UPS ───
  { id: 'situp_50', title: 'Sit-up 50', description: '50 sit-ups in one day', emoji: '🔥', xp: 50, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'situp', 'bestDay'), target: 50 }) },
  { id: 'situp_100', title: 'Sit-up 100', description: '100 sit-ups in one day', emoji: '🔥', xp: 100, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'situp', 'bestDay'), target: 100 }) },
  { id: 'situp_200', title: 'Iron Core', description: '200 sit-ups in one day', emoji: '🔥', xp: 300, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'situp', 'bestDay'), target: 200 }) },
  { id: 'situp_total_1k', title: 'Core Pro', description: '1,000 total sit-ups', emoji: '🧱', xp: 200, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'situp', 'totalReps'), target: 1000 }) },

  // ─── PER-EXERCISE: BURPEES ───
  { id: 'burpee_20', title: 'Burpee Starter', description: '20 burpees in one day', emoji: '⚡', xp: 80, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'burpee', 'bestDay'), target: 20 }) },
  { id: 'burpee_50', title: 'Burpee Crusher', description: '50 burpees in one day', emoji: '⚡', xp: 250, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'burpee', 'bestDay'), target: 50 }) },
  { id: 'burpee_total_500', title: 'Burpee Beast', description: '500 total burpees', emoji: '🌪️', xp: 400, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'burpee', 'totalReps'), target: 500 }) },

  // ─── PER-EXERCISE: JUMPING JACKS ───
  { id: 'jumpjack_60', title: 'Warm-up Pro', description: '60 jumping jacks in one day', emoji: '🎯', xp: 60, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'jumpjack', 'bestDay'), target: 60 }) },
  { id: 'jumpjack_200', title: 'Jumping Star', description: '200 jumping jacks in one day', emoji: '🎯', xp: 200, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'jumpjack', 'bestDay'), target: 200 }) },

  // ─── PER-EXERCISE: LUNGES ───
  { id: 'lunge_40', title: 'Lunge Solid', description: '40 lunges in one day', emoji: '🦶', xp: 60, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'lunge', 'bestDay'), target: 40 }) },
  { id: 'lunge_100', title: 'Lunge King', description: '100 lunges in one day', emoji: '🦶', xp: 200, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'lunge', 'bestDay'), target: 100 }) },

  // ─── PER-EXERCISE: PLANK (seconds) ───
  { id: 'plank_60', title: 'Plank Minute', description: '60 seconds plank', emoji: '⏳', xp: 60, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'plank', 'bestDay'), target: 60 }) },
  { id: 'plank_120', title: 'Plank Pro', description: '2 minutes plank', emoji: '⏳', xp: 150, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'plank', 'bestDay'), target: 120 }) },
  { id: 'plank_300', title: 'Plank Master', description: '5 minutes plank', emoji: '⏳', xp: 400, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'plank', 'bestDay'), target: 300 }) },
  { id: 'plank_total_3600', title: 'Hour of Plank', description: '1 hour total plank', emoji: '⌛', xp: 500, category: 'exercise',
    progress: (c) => ({ current: ex(c, 'plank', 'totalReps'), target: 3600 }) },

  // ─── EXERCISE MILESTONES ───
  { id: 'all_seven', title: 'Seven Stars', description: 'All 7 exercises in one day', emoji: '⭐', xp: 200, category: 'exercise',
    progress: (c) => ({ current: c.hasAllSeven ? 1 : 0, target: 1 }) },

  // ─── NUTRITION ───
  { id: 'protein_day_1', title: 'Protein Day', description: 'Hit your protein target for a day', emoji: '🥩', xp: 60, category: 'nutrition',
    progress: (c) => ({ current: c.proteinDaysMet, target: 1 }) },
  { id: 'protein_days_10', title: 'Protein Habit', description: 'Hit protein target on 10 days', emoji: '🍗', xp: 150, category: 'nutrition',
    progress: (c) => ({ current: c.proteinDaysMet, target: 10 }) },
  { id: 'protein_days_30', title: 'Macro Master', description: 'Hit protein target on 30 days', emoji: '🥛', xp: 500, category: 'nutrition',
    progress: (c) => ({ current: c.proteinDaysMet, target: 30 }) },
  { id: 'protein_week', title: 'Protein Streak', description: '7 days in a row hitting protein', emoji: '🔥', xp: 250, category: 'nutrition',
    progress: (c) => ({ current: c.proteinStreak, target: 7 }) },
  { id: 'big_protein', title: 'Big Eater', description: '200g protein in one day', emoji: '💪', xp: 200, category: 'nutrition',
    progress: (c) => ({ current: c.bestProteinDay, target: 200 }) },
  { id: 'food_logged_30', title: 'Food Diary', description: 'Logged food on 30 days', emoji: '📒', xp: 300, category: 'nutrition',
    progress: (c) => ({ current: c.nutritionDaysLogged, target: 30 }) },
  { id: 'perfect_week', title: 'Perfect Week', description: '7 perfect days (workout + protein)', emoji: '🌟', xp: 600, category: 'nutrition',
    progress: (c) => ({ current: c.perfectDays, target: 7 }) },

  // ─── SECRET (hidden until unlocked) ───
  { id: 'secret_perfect_day', title: 'In Sync', description: 'Completed your workout AND hit protein in one day', emoji: '✨', xp: 300, category: 'nutrition', secret: true,
    progress: (c) => ({ current: c.perfectDays > 0 ? 1 : 0, target: 1 }) },
  { id: 'secret_protein_beast', title: 'Protein Beast', description: '300g protein in a single day', emoji: '🦾', xp: 500, category: 'nutrition', secret: true,
    progress: (c) => ({ current: c.bestProteinDay, target: 300 }) },
  { id: 'secret_midnight', title: 'Midnight Grind', description: 'Completed a workout between midnight and 1 AM', emoji: '🌌', xp: 200, category: 'misc', secret: true,
    progress: (c) => ({ current: c.hasMidnight ? 1 : 0, target: 1 }) },
  { id: 'secret_weekend', title: 'Weekend Warrior', description: 'Completed both Saturday and Sunday in one week', emoji: '🏖️', xp: 250, category: 'days', secret: true,
    progress: (c) => ({ current: c.hasWeekendWarrior ? 1 : 0, target: 1 }) },
  { id: 'secret_marathon', title: 'Marathoner', description: '1,000 total reps in a single day', emoji: '🏃', xp: 800, category: 'reps', secret: true,
    progress: (c) => ({ current: c.maxRepsInDay, target: 1000 }) },

  // ─── SOCIAL ───
  { id: 'first_friend', title: 'First Friend', description: 'Added your first friend', emoji: '🤝', xp: 100, category: 'social',
    progress: (c) => ({ current: c.friendsCount, target: 1 }) },
  { id: 'friends_5', title: 'Squad', description: '5 friends', emoji: '👥', xp: 200, category: 'social',
    progress: (c) => ({ current: c.friendsCount, target: 5 }) },
  { id: 'friends_10', title: 'Community', description: '10 friends', emoji: '🫂', xp: 400, category: 'social',
    progress: (c) => ({ current: c.friendsCount, target: 10 }) },
  { id: 'friends_25', title: 'Influencer', description: '25 friends', emoji: '🌐', xp: 900, category: 'social',
    progress: (c) => ({ current: c.friendsCount, target: 25 }) },
  { id: 'social_butterfly', title: 'Social Butterfly', description: '3+ friends and 1+ referral', emoji: '🦋', xp: 300, category: 'social',
    progress: (c) => ({ current: (c.friendsCount >= 3 && c.referralCount >= 1) ? 1 : Math.min(c.friendsCount / 3, 0.9), target: 1 }) },

  // ─── REFERRAL ───
  { id: 'referral_joined', title: 'Welcome Bonus', description: 'Joined via a referral link', emoji: '🎁', xp: 50, category: 'referral',
    progress: (c) => ({ current: c.hasJoinedViaReferral ? 1 : 0, target: 1 }) },
  { id: 'referral_1', title: 'First Recruit', description: 'Referred your first friend', emoji: '📨', xp: 100, category: 'referral',
    progress: (c) => ({ current: c.referralCount, target: 1 }) },
  { id: 'referral_3', title: 'Recruiter', description: 'Referred 3 friends', emoji: '📬', xp: 250, category: 'referral',
    progress: (c) => ({ current: c.referralCount, target: 3 }) },
  { id: 'referral_5', title: 'Talent Scout', description: 'Referred 5 friends', emoji: '🔍', xp: 500, category: 'referral',
    progress: (c) => ({ current: c.referralCount, target: 5 }) },
  { id: 'referral_10', title: 'Ambassador', description: 'Referred 10 friends', emoji: '🌟', xp: 1000, category: 'referral',
    progress: (c) => ({ current: c.referralCount, target: 10 }) },
  { id: 'referral_25', title: 'Legend Recruiter', description: 'Referred 25 friends', emoji: '👑', xp: 2500, category: 'referral',
    progress: (c) => ({ current: c.referralCount, target: 25 }) },
  { id: 'points_250', title: 'Point Hunter', description: 'Earned 250 total points', emoji: '💰', xp: 100, category: 'referral',
    progress: (c) => ({ current: c.totalPointsEarned, target: 250 }) },
  { id: 'points_1000', title: 'Point Master', description: 'Earned 1,000 total points', emoji: '💎', xp: 400, category: 'referral',
    progress: (c) => ({ current: c.totalPointsEarned, target: 1000 }) },
  { id: 'points_5000', title: 'Point Legend', description: 'Earned 5,000 total points', emoji: '🪙', xp: 1500, category: 'referral',
    progress: (c) => ({ current: c.totalPointsEarned, target: 5000 }) },

  // ─── DUEL ───
  { id: 'duel_first', title: 'Into the Arena', description: 'Played your first duel', emoji: '⚔️', xp: 100, category: 'duel',
    progress: (c) => ({ current: c.duelTotal, target: 1 }) },
  { id: 'duel_win_1', title: 'First Victory', description: 'Won your first duel', emoji: '🏅', xp: 150, category: 'duel',
    progress: (c) => ({ current: c.duelWins, target: 1 }) },
  { id: 'duel_win_3', title: 'Hat-trick', description: 'Won 3 duels', emoji: '🎯', xp: 300, category: 'duel',
    progress: (c) => ({ current: c.duelWins, target: 3 }) },
  { id: 'duel_5', title: 'Battle Tested', description: 'Played 5 duels', emoji: '🛡️', xp: 400, category: 'duel',
    progress: (c) => ({ current: c.duelTotal, target: 5 }) },
  { id: 'duel_win_10', title: 'Gladiator', description: 'Won 10 duels', emoji: '⚡', xp: 750, category: 'duel',
    progress: (c) => ({ current: c.duelWins, target: 10 }) },
  { id: 'duel_10', title: 'Arena Veteran', description: 'Played 10 duels', emoji: '🗡️', xp: 700, category: 'duel',
    progress: (c) => ({ current: c.duelTotal, target: 10 }) },
  { id: 'duel_win_streak_3', title: 'On Fire', description: '3 duel wins in a row', emoji: '🔥', xp: 500, category: 'duel',
    progress: (c) => ({ current: c.duelWinStreak, target: 3 }) },
  { id: 'duel_win_25', title: 'Champion', description: 'Won 25 duels', emoji: '🏆', xp: 1500, category: 'duel',
    progress: (c) => ({ current: c.duelWins, target: 25 }) },
  { id: 'duel_25', title: 'Warrior', description: 'Played 25 duels', emoji: '⚔️', xp: 1200, category: 'duel',
    progress: (c) => ({ current: c.duelTotal, target: 25 }) },

  // ─── MISC ───
  { id: 'custom_food', title: 'Home Cook', description: 'Added a custom food entry', emoji: '🍳', xp: 50, category: 'misc',
    progress: (c) => ({ current: c.hasCustomFood ? 1 : 0, target: 1 }) },
  { id: 'profile_complete', title: 'Identified', description: 'Filled in all body stats', emoji: '🪪', xp: 80, category: 'misc',
    progress: (c) => ({ current: (c.profile.weight > 0 && c.profile.height > 0 && (c.profile.age ?? 0) > 0) ? 1 : 0, target: 1 }) },
  { id: 'early_bird', title: 'Early Bird', description: 'Completed a workout before 8 AM', emoji: '🌅', xp: 150, category: 'misc',
    progress: (c) => ({ current: c.hasEarlyBird ? 1 : 0, target: 1 }) },
  { id: 'night_owl', title: 'Night Owl', description: 'Completed a workout after 10 PM', emoji: '🦉', xp: 150, category: 'misc',
    progress: (c) => ({ current: c.hasNightOwl ? 1 : 0, target: 1 }) },
  { id: 'double_down', title: 'Overachiever', description: '2× daily target for push-ups, squats & sit-ups', emoji: '🚀', xp: 300, category: 'misc',
    progress: (c) => ({ current: c.hasDoubleDown ? 1 : 0, target: 1 }) },
  { id: 'comeback_kid', title: 'Comeback Kid', description: 'Returned after 7+ days off', emoji: '💫', xp: 250, category: 'misc',
    progress: (c) => ({ current: c.hasComeback ? 1 : 0, target: 1 }) },
];

export const ACHIEVEMENT_CATEGORIES: { id: AchievementCategory; emoji: string }[] = [
  { id: 'streak',    emoji: '🔥' },
  { id: 'reps',      emoji: '💪' },
  { id: 'days',      emoji: '📅' },
  { id: 'exercise',  emoji: '🏋️' },
  { id: 'nutrition', emoji: '🍽️' },
  { id: 'social',    emoji: '👥' },
  { id: 'referral',  emoji: '📨' },
  { id: 'duel',      emoji: '⚔️' },
  { id: 'misc',      emoji: '✨' }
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
