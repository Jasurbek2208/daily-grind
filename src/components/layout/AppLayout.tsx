import { useEffect, useRef, useState } from 'react';
import { Outlet, useOutletContext } from 'react-router-dom';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { useTodayLog, type UseTodayLogReturn } from '@/hooks/useTodayLog';
import { useStats, type UseStatsReturn } from '@/hooks/useStats';
import { useAchievements, type UseAchievementsReturn } from '@/hooks/useAchievements';
import { useFriends } from '@/hooks/useFriends';
import { useReferrals } from '@/hooks/useReferrals';
import { useChallenges } from '@/hooks/useChallenges';
import { useChatIdentity } from '@/hooks/useChatIdentity';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import { AchievementUnlockCelebration } from '@/components/achievements/AchievementUnlockCelebration';
import type { ChatIdentity } from '@/lib/crypto';

export interface LayoutContext {
  today: UseTodayLogReturn;
  stats: UseStatsReturn;
  achievements: UseAchievementsReturn;
  /** This device's E2E chat identity (null until ready / unsupported) */
  chatIdentity: ChatIdentity | null;
}

export function useLayoutContext(): LayoutContext {
  return useOutletContext<LayoutContext>();
}

export function AppLayout() {
  const uid = useAuthStore((s) => s.user?.uid ?? null);
  const profile = useUserStore((s) => s.profile);
  const updateProfile = useUserStore((s) => s.update);

  // Subscribe once at layout level → all screens share the same data
  const today = useTodayLog(uid);
  const stats = useStats(uid, profile, 90);
  const friends = useFriends(uid);
  const { referrals } = useReferrals(uid);
  const { all: challenges } = useChallenges(uid);
  const { identity: chatIdentity } = useChatIdentity(uid);
  const achievements = useAchievements({
    uid,
    profile,
    stats,
    todayLog: today.log,
    friendsCount: friends.accepted.length,
    referrals,
    challenges
  });

  // ── Stats sync to profile (for leaderboard) ──
  const syncTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (!profile || stats.loading) return;

    const current = profile.stats;
    const next = {
      totalReps: stats.totalReps,
      totalActiveDays: stats.activeDays,
      totalCompletedDays: stats.completedDays,
      currentStreak: stats.currentStreak,
      bestStreak: Math.max(current?.bestStreak ?? 0, stats.bestStreak),
      xp: achievements.totalXp,
      level: achievements.level,
      perExercise: stats.perExercise
    };

    const same =
      current?.totalReps === next.totalReps &&
      current?.totalActiveDays === next.totalActiveDays &&
      current?.totalCompletedDays === next.totalCompletedDays &&
      current?.currentStreak === next.currentStreak &&
      current?.bestStreak === next.bestStreak &&
      current?.xp === next.xp &&
      current?.level === next.level;

    if (same) return;

    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      updateProfile({ stats: next }).catch((err) =>
        console.warn('Stats sync failed:', err)
      );
    }, 4000);

    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [
    stats.totalReps,
    stats.activeDays,
    stats.completedDays,
    stats.currentStreak,
    stats.bestStreak,
    stats.perExercise,
    stats.loading,
    achievements.totalXp,
    achievements.level,
    profile,
    updateProfile
  ]);

  // ── Global achievement celebration ──
  const [celebrating, setCelebrating] = useState<string | null>(null);
  useEffect(() => {
    if (achievements.newUnlocks.length === 0) return;
    if (celebrating !== null) return; // already celebrating one
    const first = achievements.newUnlocks[0]!;
    setCelebrating(first.def.id);
  }, [achievements.newUnlocks, celebrating]);

  const celebrationTarget = celebrating
    ? achievements.statuses.find((s) => s.def.id === celebrating) ?? null
    : null;

  const context: LayoutContext = { today, stats, achievements, chatIdentity };

  return (
    <div className="antialiased min-h-screen flex flex-col" style={{ background: 'var(--bg)' }} translate='no'>
      <Header pendingWrites={today.hasPendingWrites} />

      <main className="flex-1 max-w-md w-full mx-auto px-4 pt-3 pb-24" translate='no'>
        <Outlet context={context} />
      </main>

      <BottomNav />

      {/* App-wide celebration for newly unlocked achievements */}
      <AchievementUnlockCelebration
        status={celebrationTarget}
        onClose={() => {
          if (celebrating) achievements.acknowledgeNew(celebrating);
          setCelebrating(null);
        }}
      />
    </div>
  );
}
