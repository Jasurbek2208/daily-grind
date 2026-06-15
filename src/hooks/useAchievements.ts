import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { subDays, addDays } from 'date-fns';
import { db, COLLECTIONS } from '@/config/firebase';
import {
  buildAchievementStatuses,
  computeTotalXp,
  dayHasAllSeven,
  detectNewUnlocks,
  persistUnlock,
  type AchievementStatus
} from '@/lib/achievements';
import { sumMacros } from '@/lib/macros';
import { isDayCompleted, totalRepsForDay } from '@/lib/stats';
import { toDateKey, fromDateKey } from '@/lib/dates';
import { levelFromXp, xpForLevel } from '@/lib/utils';
import type { Achievement, Challenge, DayLog, Referral, UserProfile } from '@/types';
import type { UseStatsReturn } from './useStats';

interface UseAchievementsInput {
  uid: string | null;
  profile: UserProfile | null;
  stats: UseStatsReturn;
  todayLog: DayLog | null;
  friendsCount: number;
  referrals: Referral[];
  challenges: Challenge[];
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

/** Compute consecutive win streak from most-recent completed challenges */
function computeDuelWinStreak(challenges: Challenge[], uid: string): number {
  const completed = challenges
    .filter((c) => c.status === 'completed' && c.endsAt !== null)
    .sort((a, b) => (b.endsAt ?? 0) - (a.endsAt ?? 0));
  let streak = 0;
  for (const c of completed) {
    if (c.winnerUid === uid) streak++;
    else break;
  }
  return streak;
}

export function useAchievements(input: UseAchievementsInput): UseAchievementsReturn {
  const { uid, profile, stats, todayLog, friendsCount, referrals, challenges } = input;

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

    // Find best-day "all seven" by scanning logs
    let hasAllSeven = false;
    for (const log of Object.values(stats.logs)) {
      if (dayHasAllSeven(log)) {
        hasAllSeven = true;
        break;
      }
    }

    const hasCustomFood = (todayLog?.foodEntries ?? []).some((e) => !e.foodId);

    // ── Early bird / night owl / midnight ──
    let hasEarlyBird = false;
    let hasNightOwl = false;
    let hasMidnight = false;
    for (const log of Object.values(stats.logs)) {
      if (log.completedAt) {
        const hour = new Date(log.completedAt).getHours();
        if (hour === 0) hasMidnight = true;
        if (hour < 8) hasEarlyBird = true;
        if (hour >= 22) hasNightOwl = true;
      }
      if (hasEarlyBird && hasNightOwl && hasMidnight) break;
    }

    // ── Max single-day reps + weekend warrior ──
    let maxRepsInDay = 0;
    let hasWeekendWarrior = false;
    for (const key of Object.keys(stats.logs)) {
      const log = stats.logs[key];
      maxRepsInDay = Math.max(maxRepsInDay, totalRepsForDay(log));
      // Weekend warrior: a completed Saturday followed by a completed Sunday
      const d = fromDateKey(key);
      if (d.getDay() === 6 && isDayCompleted(log)) {
        const sundayKey = toDateKey(addDays(d, 1));
        if (isDayCompleted(stats.logs[sundayKey])) hasWeekendWarrior = true;
      }
    }

    // ── Protein streak (consecutive days protein target met) ──
    const targetProtein = stats.macroTargets?.protein ?? 0;
    let proteinStreak = 0;
    if (targetProtein > 0) {
      for (let i = 0; i < 365; i++) {
        const key = toDateKey(subDays(new Date(), i));
        const p = sumMacros(stats.logs[key]?.foodEntries).protein;
        if (p >= targetProtein) proteinStreak++;
        else if (i === 0) continue; // today not logged yet — don't reset
        else break;
      }
    }

    // ── Double down (2× default targets in one day for pushup + squat + situp) ──
    let hasDoubleDown = false;
    for (const log of Object.values(stats.logs)) {
      if (
        (log.exercises?.pushup ?? 0) >= 200 &&
        (log.exercises?.squat ?? 0) >= 200 &&
        (log.exercises?.situp ?? 0) >= 200
      ) {
        hasDoubleDown = true;
        break;
      }
    }

    // ── Comeback: any gap ≥ 7 days between consecutive active days ──
    let hasComeback = false;
    const activeDates = Object.keys(stats.logs)
      .filter((d) => Object.values(stats.logs[d]?.exercises ?? {}).some((v) => (v ?? 0) > 0))
      .sort();
    for (let i = 1; i < activeDates.length; i++) {
      const prev = new Date(activeDates[i - 1]!).getTime();
      const curr = new Date(activeDates[i]!).getTime();
      if ((curr - prev) / (1000 * 60 * 60 * 24) >= 7) {
        hasComeback = true;
        break;
      }
    }

    // ── Referral context ──
    const referralCount = referrals.filter((r) => r.referrerCredited).length;
    const hasJoinedViaReferral = !!(profile.referralRewardClaimed && profile.referredBy);

    // ── Duel context ──
    const completedChallenges = challenges.filter((c) => c.status === 'completed');
    const duelTotal = completedChallenges.length;
    const duelWins = completedChallenges.filter((c) => c.winnerUid === uid).length;
    const duelWinStreak = uid ? computeDuelWinStreak(challenges, uid) : 0;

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
        profile,
        referralCount,
        hasJoinedViaReferral,
        duelTotal,
        duelWins,
        duelWinStreak,
        hasEarlyBird,
        hasNightOwl,
        hasDoubleDown,
        hasComeback,
        totalPointsEarned: profile.totalPointsEarned ?? 0,
        proteinDaysMet: stats.nutrition.daysProteinMet,
        proteinStreak,
        bestProteinDay: stats.nutrition.bestProteinDay,
        nutritionDaysLogged: stats.nutrition.daysLogged,
        perfectDays: stats.nutrition.perfectDays,
        hasMidnight,
        hasWeekendWarrior,
        maxRepsInDay
      },
      saved
    );
  }, [profile, stats, todayLog?.foodEntries, friendsCount, referrals, challenges, uid, saved]);

  // Auto-persist new unlocks (only after Firestore snapshot has loaded)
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
