import { subDays } from 'date-fns';
import { EXERCISE_MAP, DEFAULT_ACTIVE } from '@/config/exercises';
import type { DayLog, ExerciseId, ExerciseStats } from '@/types';
import { toDateKey, fromDateKey } from './dates';

/**
 * Required exercises that must all hit target for a day to count as "completed".
 * Defaults to the main 3 (pushup, squat, situp).
 */
const REQUIRED_FOR_COMPLETION: ExerciseId[] = ['pushup', 'squat', 'situp'];

/** Check if a day meets the completion criteria */
export function isDayCompleted(
  log: DayLog | null | undefined,
  required: ExerciseId[] = REQUIRED_FOR_COMPLETION
): boolean {
  if (!log) return false;
  return required.every((id) => {
    const ex = EXERCISE_MAP[id];
    return (log.exercises?.[id] ?? 0) >= ex.target;
  });
}

/** Total reps across active exercises for a single day */
export function totalRepsForDay(
  log: DayLog | null | undefined,
  activeExercises: readonly ExerciseId[] = DEFAULT_ACTIVE
): number {
  if (!log) return 0;
  return activeExercises.reduce((sum, id) => sum + (log.exercises?.[id] ?? 0), 0);
}

/** Current streak — consecutive completed days ending YESTERDAY (today not yet required) */
export function calculateStreak(logs: Record<string, DayLog>): number {
  let streak = 0;
  for (let i = 1; i < 365; i++) {
    const date = toDateKey(subDays(new Date(), i));
    const log = logs[date];
    if (!log || !isDayCompleted(log)) break;
    streak++;
  }
  return streak;
}

/** Best ever streak in the log data */
export function calculateBestStreak(logs: Record<string, DayLog>): number {
  const dates = Object.keys(logs).sort();
  let best = 0;
  let current = 0;
  let prevDate: string | null = null;

  for (const date of dates) {
    const log = logs[date];
    if (!log || !isDayCompleted(log)) {
      current = 0;
      prevDate = null;
      continue;
    }
    if (prevDate) {
      const diffDays =
        (fromDateKey(date).getTime() - fromDateKey(prevDate).getTime()) / 86400000;
      current = diffDays === 1 ? current + 1 : 1;
    } else {
      current = 1;
    }
    best = Math.max(best, current);
    prevDate = date;
  }
  return best;
}

/** Per-exercise aggregate stats */
export function calculateExerciseStats(
  logs: Record<string, DayLog>,
  exerciseId: ExerciseId
): ExerciseStats {
  const target = EXERCISE_MAP[exerciseId].target;
  let totalReps = 0;
  let bestDay = 0;
  let daysCompleted = 0;
  let daysActive = 0;

  for (const date of Object.keys(logs)) {
    const v = logs[date]?.exercises?.[exerciseId] ?? 0;
    if (v > 0) {
      totalReps += v;
      bestDay = Math.max(bestDay, v);
      daysActive++;
      if (v >= target) daysCompleted++;
    }
  }
  return { totalReps, bestDay, daysCompleted, daysActive };
}

/** Day-of-week activity distribution (0=Sun, 6=Sat) */
export function dayOfWeekDistribution(logs: Record<string, DayLog>): {
  totals: number[];
  counts: number[];
  averages: number[];
  bestDow: number;
} {
  const totals = [0, 0, 0, 0, 0, 0, 0];
  const counts = [0, 0, 0, 0, 0, 0, 0];

  for (const date of Object.keys(logs)) {
    const log = logs[date];
    if (!log) continue;
    const dow = fromDateKey(date).getDay();
    const total = totalRepsForDay(log);
    totals[dow]! += total;
    counts[dow]! += 1;
  }

  const averages = totals.map((t, i) => ((counts[i] ?? 0) > 0 ? t / counts[i]! : 0));
  const bestDow = averages.indexOf(Math.max(...averages));

  return { totals, counts, averages, bestDow };
}

/** Sum of total reps across N days */
export function totalRepsForRange(
  logs: Record<string, DayLog>,
  dateKeys: readonly string[]
): number {
  return dateKeys.reduce((sum, d) => sum + totalRepsForDay(logs[d]), 0);
}

/** Percentage completion rate */
export function completionRate(
  logs: Record<string, DayLog>
): { completed: number; active: number; rate: number } {
  const entries = Object.values(logs);
  const active = entries.filter((l) => totalRepsForDay(l) > 0).length;
  const completed = entries.filter((l) => isDayCompleted(l)).length;
  const rate = active > 0 ? completed / active : 0;
  return { completed, active, rate };
}
