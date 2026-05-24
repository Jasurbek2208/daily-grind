import type { Exercise, ExerciseId } from '@/types';
import type { TFunction } from 'i18next';

export const EXERCISES: Exercise[] = [
  {
    id: 'pushup',
    name: 'Push-up',
    emoji: '💪',
    target: 100,
    color: '#22c55e',
    muscles: 'Chest · Shoulders · Arms',
    description: 'The best exercise for chest, shoulder and arm muscles',
    keywords: ['otjimanie', 'pushup', 'push-up', 'push up', 'отжимание', 'qoltiq'],
    formTips: []
  },
  {
    id: 'squat',
    name: 'Squat',
    emoji: '🦵',
    target: 100,
    color: '#ef4444',
    muscles: 'Thighs · Glutes · Calves',
    description: 'The core exercise for lower body muscles',
    keywords: ['prisidanie', 'squat', 'присидание', 'присед', "cho'kkalash"],
    formTips: []
  },
  {
    id: 'situp',
    name: 'Sit-up',
    emoji: '🔥',
    target: 100,
    color: '#f59e0b',
    muscles: 'Abs · Obliques',
    description: 'Strengthens the core muscles',
    keywords: ['press', 'situp', 'sit-up', 'crunch', 'qorin', 'пресс'],
    formTips: []
  },
  {
    id: 'burpee',
    name: 'Burpee',
    emoji: '⚡',
    target: 20,
    color: '#8b5cf6',
    muscles: 'Full body · Cardio',
    description: 'The most effective full-body exercise',
    keywords: ['burpee', 'берпи'],
    formTips: []
  },
  {
    id: 'jumpjack',
    name: 'Jumping Jack',
    emoji: '🎯',
    target: 60,
    color: '#0ea5e9',
    muscles: 'Warm-up · Endurance',
    description: 'The perfect warm-up exercise',
    keywords: ['jumping jack', 'jumpjack', 'isitish', 'прыжки'],
    formTips: []
  },
  {
    id: 'lunge',
    name: 'Lunge',
    emoji: '🦶',
    target: 40,
    color: '#ec4899',
    muscles: 'Thighs · Glutes · Balance',
    description: 'For balance and strength',
    keywords: ['lunge', 'выпад'],
    formTips: []
  },
  {
    id: 'plank',
    name: 'Plank',
    emoji: '⏳',
    target: 60,
    unit: 'sek',
    color: '#14b8a6',
    muscles: 'Core · Back · Shoulders',
    description: 'Static exercise — builds core strength',
    keywords: ['plank', 'planka', 'планка'],
    formTips: []
  }
];

/** Default active exercises for new users — all 7 */
export const DEFAULT_ACTIVE: ExerciseId[] = [
  'pushup', 'squat', 'situp', 'burpee', 'jumpjack', 'lunge', 'plank'
];

/** Get exercise by id, with safe fallback */
export function getExercise(id: ExerciseId): Exercise {
  const found = EXERCISES.find((e) => e.id === id);
  if (!found) throw new Error(`Unknown exercise: ${id}`);
  return found;
}

/** Map of exercise IDs to definitions for O(1) lookup */
export const EXERCISE_MAP: Record<ExerciseId, Exercise> = EXERCISES.reduce(
  (acc, ex) => ({ ...acc, [ex.id]: ex }),
  {} as Record<ExerciseId, Exercise>
);

// ─────────────────────────────────────────
// i18n helpers — get translated exercise display strings
// ─────────────────────────────────────────

export function getExerciseName(t: TFunction, id: ExerciseId): string {
  return t(`exercise.names.${id}`);
}

export function getExerciseMuscles(t: TFunction, id: ExerciseId): string {
  return t(`exercise.details.${id}.muscles`);
}

export function getExerciseDescription(t: TFunction, id: ExerciseId): string {
  return t(`exercise.details.${id}.description`);
}

export function getExerciseFormTips(t: TFunction, id: ExerciseId): string[] {
  const tips = t(`exercise.details.${id}.tips`, { returnObjects: true });
  return Array.isArray(tips) ? (tips as string[]) : [];
}

export function getExerciseUnit(t: TFunction, ex: Exercise): string {
  return ex.unit === 'sek' ? t('exercise.units.seconds') : t('exercise.units.reps');
}
