import { useEffect, useMemo, useState, useCallback } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import { toDateKey } from '@/lib/dates';
import {
  setExerciseReps,
  setDayNote,
  addFoodEntry as addFoodEntryDoc,
  removeFoodEntry as removeFoodEntryDoc,
  clearFoodEntries
} from '@/lib/workout';
import { entryFromFood, sumMacros, type MacroTotals } from '@/lib/macros';
import { nanoId } from '@/lib/utils';
import type { DayLog, ExerciseId, Food, FoodEntry } from '@/types';

export interface UseTodayLogReturn {
  log: DayLog | null;
  date: string;
  loading: boolean;
  hasPendingWrites: boolean;
  error: Error | null;
  /** Total macros for today */
  macros: MacroTotals;

  // Exercises
  addReps: (exerciseId: ExerciseId, delta: number) => Promise<void>;

  // Food
  addFood: (food: Food, servings?: number) => Promise<void>;
  /** Quick add — creates an entry with just protein (no full macros) */
  addQuickProtein: (grams: number, label?: string, emoji?: string) => Promise<void>;
  /** Add a custom entry (user-defined) */
  addCustomFood: (input: {
    name: string;
    protein: number;
    carbs?: number;
    fat?: number;
    kcal?: number;
    emoji?: string;
  }) => Promise<void>;
  removeFoodEntry: (entry: FoodEntry) => Promise<void>;
  resetFood: () => Promise<void>;

  // Notes
  setNote: (note: string) => Promise<void>;
}

export function useTodayLog(uid: string | null): UseTodayLogReturn {
  const date = useMemo(() => toDateKey(), []);
  const [log, setLog] = useState<DayLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);

  useEffect(() => {
    if (!uid) {
      setLog(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const ref = doc(db, COLLECTIONS.logs(uid), date);

    const unsub = onSnapshot(
      ref,
      { includeMetadataChanges: true },
      (snap) => {
        setLog(snap.exists() ? (snap.data() as DayLog) : null);
        setHasPendingWrites(snap.metadata.hasPendingWrites);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('useTodayLog error:', err);
        setError(err);
        setLoading(false);
      }
    );

    return unsub;
  }, [uid, date]);

  const macros = useMemo(() => sumMacros(log?.foodEntries), [log?.foodEntries]);

  const addReps = useCallback(
    async (exerciseId: ExerciseId, delta: number) => {
      if (!uid) return;
      const current = log?.exercises?.[exerciseId] ?? 0;
      const next = Math.max(0, current + delta);
      if (next === current) return;
      await setExerciseReps(uid, date, exerciseId, next);
    },
    [uid, date, log]
  );

  const addFood = useCallback(
    async (food: Food, servings = 1) => {
      if (!uid) return;
      const entry = entryFromFood(food, servings, nanoId(10), Date.now());
      await addFoodEntryDoc(uid, date, entry);
    },
    [uid, date]
  );

  const addQuickProtein = useCallback(
    async (grams: number, label = "Tezkor qo'shish", emoji = '⚡') => {
      if (!uid || grams <= 0) return;
      const entry: FoodEntry = {
        id: nanoId(10),
        name: label,
        servings: 1,
        protein: grams,
        carbs: 0,
        fat: 0,
        kcal: grams * 4, // 4 kcal per gram of protein
        emoji,
        timestamp: Date.now()
      };
      await addFoodEntryDoc(uid, date, entry);
    },
    [uid, date]
  );

  const addCustomFood = useCallback(
    async (input: {
      name: string;
      protein: number;
      carbs?: number;
      fat?: number;
      kcal?: number;
      emoji?: string;
    }) => {
      if (!uid) return;
      const protein = Math.max(0, input.protein);
      const carbs = Math.max(0, input.carbs ?? 0);
      const fat = Math.max(0, input.fat ?? 0);
      // If kcal not provided, estimate from macros (4 P + 4 C + 9 F)
      const kcal = input.kcal !== undefined
        ? Math.max(0, input.kcal)
        : Math.round(protein * 4 + carbs * 4 + fat * 9);

      const entry: FoodEntry = {
        id: nanoId(10),
        name: input.name,
        servings: 1,
        protein,
        carbs,
        fat,
        kcal,
        emoji: input.emoji ?? '🍽️',
        timestamp: Date.now()
      };
      await addFoodEntryDoc(uid, date, entry);
    },
    [uid, date]
  );

  const removeFoodEntry = useCallback(
    async (entry: FoodEntry) => {
      if (!uid) return;
      await removeFoodEntryDoc(uid, date, entry);
    },
    [uid, date]
  );

  const resetFood = useCallback(async () => {
    if (!uid) return;
    await clearFoodEntries(uid, date);
  }, [uid, date]);

  const setNote = useCallback(
    async (note: string) => {
      if (!uid) return;
      await setDayNote(uid, date, note);
    },
    [uid, date]
  );

  return {
    log,
    date,
    loading,
    hasPendingWrites,
    error,
    macros,
    addReps,
    addFood,
    addQuickProtein,
    addCustomFood,
    removeFoodEntry,
    resetFood,
    setNote
  };
}
