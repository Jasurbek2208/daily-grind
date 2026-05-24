import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import {
  buildAchievementStatuses,
  computeTotalXp,
  dayHasAllSeven,
  detectNewUnlocks,
  persistUnlock,
  type AchievementStatus
} from '@/lib/achievements';
import { levelFromXp, xpForLevel } from '@/lib/utils';
import type { Achievement, DayLog, UserProfile } from '@/types';
import type { UseStatsReturn } from './useStats';

interface UseAchievementsInput {
  uid: string | null;
  profile: UserProfile | null;
  stats: UseStatsReturn;
  todayLog: DayLog | null;
  friendsCount: number;
}

export interface UseAchievementsReturn {
  statuses: AchievementStatus[];
  unlocked: Achievement[];
  /** Statuses that just transitioned from locked → unlocked (since last fetch) */
  newUnlocks: AchievementStatus[];
  /** Acknowledge that the celebration has been shown */
  acknowledgeNew: (id: string) => void;
  totalXp: number;
  level: number;
  xpInLevel: number;
  xpForNextLevel: number;
  levelProgress: number; // 0..1
}

const ACK_STORAGE_PREFIX = 'dg.achievements.ack.';

function ackStorageKey(uid: string | null): string | null {
  return uid ? `${ACK_STORAGE_PREFIX}${uid}` : null;
}

function loadAcknowledged(uid: string | null): Set<string> {
  const key = ackStorageKey(uid);
  if (!key) return new Set();
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr) : new Set();
  } catch {
    return new Set();
  }
}

function saveAcknowledged(uid: string | null, ids: Set<string>): void {
  const key = ackStorageKey(uid);
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify([...ids]));
  } catch {
    // ignore quota / privacy mode errors
  }
}

export function useAchievements(input: UseAchievementsInput): UseAchievementsReturn {
  const { uid, profile, stats, todayLog, friendsCount } = input;

  const [saved, setSaved] = useState<Record<string, Achievement>>({});
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [acknowledged, setAcknowledged] = useState<Set<string>>(() => loadAcknowledged(uid));

  // Reload acknowledged set when user changes
  useEffect(() => {
    setAcknowledged(loadAcknowledged(uid));
  }, [uid]);

  // Subscribe to unlocked achievements
  useEffect(() => {
    if (!uid) {
      setSaved({});
      setSavedLoaded(false);
      return;
    }
    setSavedLoaded(false);
    const unsub = onSnapshot(
      collection(db, COLLECTIONS.achievements(uid)),
      (snap) => {
        const map: Record<string, Achievement> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as Achievement;
          map[data.id] = data;
        });
        setSaved(map);
        setSavedLoaded(true);
      },
      (err) => {
        console.warn('useAchievements err:', err);
        setSavedLoaded(true);
      }
    );
    return unsub;
  }, [uid]);

  // Build statuses
  const statuses = useMemo<AchievementStatus[]>(() => {
    if (!profile) return [];

    // Find best-day "all seven" by scanning logs (cheap: O(days * 7))
    let hasAllSeven = false;
    for (const log of Object.values(stats.logs)) {
      if (dayHasAllSeven(log)) {
        hasAllSeven = true;
        break;
      }
    }

    const hasCustomFood = (todayLog?.foodEntries ?? []).some((e) => !e.foodId);

    return buildAchievementStatuses(
      {
        currentStreak: stats.currentStreak,
        bestStreak: stats.bestStreak,
        totalReps: stats.totalReps,
        totalCompletedDays: stats.completedDays,
        totalActiveDays: stats.activeDays,
        perExercise: stats.perExercise,
        friendsCount,
        hasAllSeven,
        hasCustomFood,
        profile
      },
      saved
    );
  }, [profile, stats, todayLog?.foodEntries, friendsCount, saved]);

  // Auto-persist new unlocks (only after Firestore snapshot has loaded,
  // otherwise we'd re-persist existing achievements with today's date on
  // a fresh device / cleared cache).
  useEffect(() => {
    if (!uid || !savedLoaded || statuses.length === 0) return;
    const newOnes = detectNewUnlocks(statuses);
    newOnes.forEach((s) => {
      persistUnlock(uid, s.def).catch((err) =>
        console.warn('persistUnlock err:', s.def.id, err)
      );
    });
  }, [uid, savedLoaded, statuses]);

  // Compute XP / level
  const unlockedArr = useMemo(() => Object.values(saved), [saved]);
  const totalXp = useMemo(
    () =>
      computeTotalXp(
        {
          totalReps: stats.totalReps,
          totalCompletedDays: stats.completedDays,
          bestStreak: stats.bestStreak
        },
        unlockedArr
      ),
    [stats.totalReps, stats.completedDays, stats.bestStreak, unlockedArr]
  );

  const level = levelFromXp(totalXp);
  const xpForCurrentLevel = xpForLevel(level);
  const xpForNext = xpForLevel(level + 1);
  const xpInLevel = totalXp - xpForCurrentLevel;
  const xpForNextLevel = xpForNext - xpForCurrentLevel;
  const levelProgress = xpForNextLevel > 0 ? xpInLevel / xpForNextLevel : 0;

  // Detect unacknowledged new unlocks (for celebration UI)
  const newUnlocks = useMemo(() => {
    return statuses.filter(
      (s) =>
        s.unlocked !== null &&
        !acknowledged.has(s.def.id) &&
        // Only show if unlocked recently (within last 24h)
        Date.now() - (s.unlocked?.unlockedAt ?? 0) < 24 * 60 * 60 * 1000
    );
  }, [statuses, acknowledged]);

  return {
    statuses,
    unlocked: unlockedArr,
    newUnlocks,
    acknowledgeNew: (id) =>
      setAcknowledged((prev) => {
        const next = new Set(prev);
        next.add(id);
        saveAcknowledged(uid, next);
        return next;
      }),
    totalXp,
    level,
    xpInLevel,
    xpForNextLevel,
    levelProgress
  };
}
