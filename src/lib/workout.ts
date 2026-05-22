import { doc, setDoc, deleteDoc, arrayUnion, arrayRemove, serverTimestamp } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { ExerciseId, FoodEntry } from '@/types';

/**
 * Set a specific exercise's reps for a given date.
 * Uses setDoc with merge so it works offline AND creates the doc if missing.
 * The caller passes the FINAL value (computed from current cache),
 * not a delta — this keeps the operation idempotent and offline-safe.
 */
export async function setExerciseReps(
  uid: string,
  date: string,
  exerciseId: ExerciseId,
  value: number
): Promise<void> {
  const ref = doc(db, COLLECTIONS.logs(uid), date);
  await setDoc(
    ref,
    {
      date,
      exercises: { [exerciseId]: Math.max(0, value) },
      updatedAt: Date.now(),
      _serverUpdatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

/** Add a food entry to the day's log (atomic arrayUnion) */
export async function addFoodEntry(
  uid: string,
  date: string,
  entry: FoodEntry
): Promise<void> {
  const ref = doc(db, COLLECTIONS.logs(uid), date);
  await setDoc(
    ref,
    {
      date,
      foodEntries: arrayUnion(entry),
      updatedAt: Date.now(),
      _serverUpdatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

/** Remove a food entry by passing the exact entry object */
export async function removeFoodEntry(
  uid: string,
  date: string,
  entry: FoodEntry
): Promise<void> {
  const ref = doc(db, COLLECTIONS.logs(uid), date);
  await setDoc(
    ref,
    {
      date,
      foodEntries: arrayRemove(entry),
      updatedAt: Date.now(),
      _serverUpdatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

/** Clear all food entries for a day */
export async function clearFoodEntries(uid: string, date: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.logs(uid), date);
  await setDoc(
    ref,
    {
      date,
      foodEntries: [],
      updatedAt: Date.now(),
      _serverUpdatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

/** Mark the day as fully completed (sets completedAt timestamp) */
export async function markDayCompleted(uid: string, date: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.logs(uid), date);
  await setDoc(
    ref,
    {
      date,
      completedAt: Date.now(),
      updatedAt: Date.now(),
      _serverUpdatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

/** Set a note on the day */
export async function setDayNote(
  uid: string,
  date: string,
  notes: string
): Promise<void> {
  const ref = doc(db, COLLECTIONS.logs(uid), date);
  await setDoc(
    ref,
    {
      date,
      notes: notes.slice(0, 500),
      updatedAt: Date.now(),
      _serverUpdatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

/** Permanently delete a day's log */
export async function deleteDay(uid: string, date: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.logs(uid), date);
  await deleteDoc(ref);
}
