import { useMemo } from 'react';
import { useDateRange } from './useDateRange';
import { lastNDays } from '@/lib/dates';
import {
  calculateStreak,
  calculateBestStreak,
  calculateExerciseStats,
  completionRate,
  totalRepsForDay
} from '@/lib/stats';
import { generateInsights } from '@/lib/insights';
import { calculateNutritionStats, type NutritionStats } from '@/lib/nutritionStats';
import { calculateMacroTargets, type MacroTargets } from '@/lib/macros';
import { EXERCISES } from '@/config/exercises';
import type {
  DayLog,
  ExerciseId,
  ExerciseStats,
  Insight,
  UserProfile
} from '@/types';

export interface UseStatsReturn {
  logs: Record<string, DayLog>;
  loading: boolean;
  error: Error | null;

  // Aggregate
  currentStreak: number;
  bestStreak: number;
  totalReps: number;
  activeDays: number;
  completedDays: number;
  completionRate: number;

  // Per exercise
  perExercise: Record<ExerciseId, ExerciseStats>;

  // Nutrition (combined analysis)
  nutrition: NutritionStats;
  macroTargets: MacroTargets | null;

  // Smart text insights
  insights: Insight[];
}

/**
 * Composite stats hook.
 * Subscribes to last N days of logs and computes aggregate stats + insights.
 */
export function useStats(
  uid: string | null,
  profile: UserProfile | null,
  days = 90
): UseStatsReturn {
  // Stable date range for the period
  const range = useMemo(() => {
    const arr = lastNDays(days);
    return { start: arr[0]!, end: arr[arr.length - 1]! };
  }, [days]);

  const { logs, loading, error } = useDateRange(uid, range.start, range.end);

  return useMemo(() => {
    const perExercise = {} as Record<ExerciseId, ExerciseStats>;
    EXERCISES.forEach((ex) => {
      perExercise[ex.id] = calculateExerciseStats(logs, ex.id);
    });

    const totalReps = Object.values(perExercise).reduce(
      (s, ex) => s + ex.totalReps,
      0
    );

    const rate = completionRate(logs);
    const macroTargets = profile ? calculateMacroTargets(profile) : null;
    const nutrition = calculateNutritionStats(logs, macroTargets?.protein ?? 0);
    const insights = profile ? generateInsights(logs, profile) : [];

    return {
      logs,
      loading,
      error,
      currentStreak: calculateStreak(logs),
      bestStreak: calculateBestStreak(logs),
      totalReps,
      activeDays: rate.active,
      completedDays: rate.completed,
      completionRate: rate.rate,
      perExercise,
      nutrition,
      macroTargets,
      insights
    };
    // totalRepsForDay imported to satisfy linter when not used directly here
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logs, profile, loading, error]);
}

// Re-export for screens that don't want to depend on '@/lib/stats'
export { totalRepsForDay };
