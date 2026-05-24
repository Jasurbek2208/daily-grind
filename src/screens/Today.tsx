import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLayoutContext } from '@/components/layout/AppLayout';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { useUserStore } from '@/store/userStore';
import { EXERCISES, EXERCISE_MAP } from '@/config/exercises';
import { fullDay, toDateKey } from '@/lib/dates';
import { isDayCompleted, totalRepsForDay } from '@/lib/stats';
import { Spinner } from '@/components/ui/Spinner';
import { ExerciseCard } from '@/components/exercises/ExerciseCard';
import { DailySummary } from '@/components/exercises/DailySummary';
import { DayCompletionCelebration } from '@/components/exercises/DayCompletionCelebration';
import { CoachFab } from '@/components/ai/CoachFab';
import { LevelBadge } from '@/components/achievements/LevelBadge';
import { useUIStore } from '@/store/uiStore';
import { createDailyActivity } from '@/lib/activities';
import { markDayCompleted } from '@/lib/workout';
import { useAuthStore } from '@/store/authStore';

export function Today() {
  const { t } = useTranslation();
  const profile = useUserStore((s) => s.profile)!;
  const uid = useAuthStore((s) => s.user?.uid ?? null);
  const { today, stats, achievements } = useLayoutContext();
  const pushToast = useUIStore((s) => s.pushToast);

  const [showCelebration, setShowCelebration] = useState(false);
  const wasCompleteRef = useRef(false);

  const activeIds = profile.settings.activeExercises;
  const activeExercises =
    activeIds.length > 0 ? activeIds.map((id) => EXERCISE_MAP[id]) : EXERCISES;

  const totalReps = totalRepsForDay(today.log, activeIds);
  const targetReps = activeExercises.reduce((s, ex) => s + ex.target, 0);
  const exercisesCompleted = activeExercises.filter(
    (ex) => (today.log?.exercises?.[ex.id] ?? 0) >= ex.target
  ).length;

  const dayComplete = isDayCompleted(today.log);

  // Trigger celebration + activity on first transition to complete
  useEffect(() => {
    if (!today.log) return;
    if (dayComplete && !wasCompleteRef.current) {
      setShowCelebration(true);
      wasCompleteRef.current = true;

      // Persist server-side timestamp and emit activity (fire-and-forget)
      if (uid && !today.log.completedAt) {
        markDayCompleted(uid, today.date).catch(console.warn);
      }
      if (profile) {
        createDailyActivity(
          profile,
          'completed_day',
          { totalReps },
          today.date
        ).catch(console.warn);
      }
    }
    if (!dayComplete) {
      wasCompleteRef.current = false;
    }
  }, [dayComplete, today.log, today.date, profile, uid, totalReps]);

  async function handleAdd(exerciseId: keyof typeof EXERCISE_MAP, delta: number) {
    try {
      await today.addReps(exerciseId, delta);
    } catch (err) {
      pushToast({ message: t('common.saveError'), type: 'error', emoji: '⚠️' });
      console.error(err);
    }
  }

  return (
    <>
      <ScreenContainer
        title={t('today.greeting', { name: profile.displayName.split(' ')[0] })}
        subtitle={t('today.subtitle', { day: fullDay(toDateKey()), reps: totalReps })}
      >
        <DailySummary
          totalReps={totalReps}
          targetReps={targetReps}
          exercisesCompleted={exercisesCompleted}
          exercisesTotal={activeExercises.length}
          currentStreak={stats.currentStreak}
          bestStreak={stats.bestStreak}
        />

        <LevelBadge
          level={achievements.level}
          xpInLevel={achievements.xpInLevel}
          xpForNextLevel={achievements.xpForNextLevel}
          levelProgress={achievements.levelProgress}
          totalXp={achievements.totalXp}
          unlockedCount={achievements.unlocked.length}
          totalCount={achievements.statuses.length}
        />

        {today.loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : (
          <div className="space-y-3">
            {activeExercises.map((ex, i) => (
              <ExerciseCard
                key={ex.id}
                exercise={ex}
                index={i}
                currentValue={today.log?.exercises?.[ex.id] ?? 0}
                onAdd={(delta) => handleAdd(ex.id, delta)}
              />
            ))}
          </div>
        )}

        {/* Helpful footer note */}
        <div
          className="rounded-xl p-3 text-xs leading-relaxed mt-2"
          style={{
            background: 'var(--dim)',
            color: 'var(--text-faint)'
          }}
        >
          💡 <b className="text-primary">{t('today.tip')}</b> {t('today.tipBody')}
        </div>
      </ScreenContainer>

      {/* Day completion celebration overlay */}
      <DayCompletionCelebration
        open={showCelebration}
        onClose={() => setShowCelebration(false)}
        streak={stats.currentStreak}
        totalReps={totalReps}
      />

      {/* AI Coach floating button */}
      <CoachFab />
    </>
  );
}
