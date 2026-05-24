import { useState } from 'react';
import { Flame, Award } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLayoutContext } from '@/components/layout/AppLayout';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { HeatmapCalendar } from '@/components/history/HeatmapCalendar';
import { DayDetailModal } from '@/components/history/DayDetailModal';
import { lastNDays, fullDay, fromDateKey, toDateKey } from '@/lib/dates';
import { totalRepsForDay, isDayCompleted } from '@/lib/stats';
import { EXERCISE_MAP } from '@/config/exercises';

export function History() {
  const { t } = useTranslation();
  const { stats } = useLayoutContext();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const last7 = lastNDays(7);
  const todayKey = toDateKey();

  // Quick aggregate for last 28 days
  const last28 = lastNDays(28);
  const last28Reps = last28.reduce((s, d) => s + totalRepsForDay(stats.logs[d]), 0);
  const last28Complete = last28.filter((d) => isDayCompleted(stats.logs[d])).length;

  return (
    <>
      <ScreenContainer
        title={t('history.title')}
        subtitle={t('history.subtitle')}
      >
        {/* Streak hero card */}
        <div
          className="card p-5 flex items-center gap-4"
          style={
            stats.currentStreak > 0
              ? {
                  background: 'linear-gradient(135deg, var(--card), rgba(245, 158, 11, 0.08))',
                  borderColor: '#f59e0b'
                }
              : undefined
          }
        >
          <div className="text-5xl leading-none shrink-0">
            {stats.currentStreak > 0 ? '🔥' : '💤'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="section-label mb-1">{t('history.streak.label')}</div>
            <div
              className="font-display text-4xl leading-none"
              style={{ color: stats.currentStreak > 0 ? '#f59e0b' : 'var(--text-faint)' }}
            >
              {stats.currentStreak} <span className="text-xl">{t('history.streak.days')}</span>
            </div>
            <div className="text-xs text-faint mt-1.5 flex items-center gap-1.5">
              <Award size={11} className="text-primary" />
              {t('common.record')}: <b className="text-primary">{stats.bestStreak}</b>
              <span className="mx-1">·</span>
              <Flame size={11} style={{ color: '#f59e0b' }} />
              {t('history.streak.last28', { done: last28Complete })}
            </div>
          </div>
        </div>

        {/* Heatmap */}
        <div className="card p-5">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <div className="section-label mb-0.5">📅 {t('history.heatmap.title')}</div>
              <div className="text-xs text-faint">{t('history.heatmap.subtitle')}</div>
            </div>
            <div className="font-display text-xl text-primary">{last28Reps}</div>
          </div>
          <HeatmapCalendar logs={stats.logs} onDayClick={setSelectedDay} />
        </div>

        {/* Last 7 days */}
        <div className="card p-5">
          <div className="section-label mb-3">{t('history.lastDays')}</div>
          <div className="space-y-2">
            {last7
              .slice()
              .reverse()
              .map((day) => {
                const log = stats.logs[day];
                const total = totalRepsForDay(log);
                const isToday = day === todayKey;
                const done = isDayCompleted(log);
                const date = fromDateKey(day);

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className="w-full text-left flex items-center justify-between p-3 rounded-xl active:scale-[0.98] transition-transform"
                    style={{
                      background: 'var(--dim)',
                      border: isToday ? '1.5px solid var(--primary)' : '1.5px solid transparent'
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm flex items-center gap-2">
                        {isToday ? (
                          <>
                            <span className="text-primary">📍</span> {t('history.today')}
                          </>
                        ) : (
                          fullDay(date)
                        )}
                        <span className="text-xs text-faint font-normal">— {t('history.dayLabel', { day: date.getDate() })}</span>
                      </div>
                      <div className="flex gap-1 mt-1.5 flex-wrap">
                        {(['pushup', 'squat', 'situp'] as const).map((id) => {
                          const ex = EXERCISE_MAP[id];
                          const v = log?.exercises?.[id] ?? 0;
                          const ok = v >= ex.target;
                          return (
                            <span
                              key={id}
                              className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                              style={{
                                background: ok ? `${ex.color}33` : 'var(--card-elev)',
                                color: ok ? ex.color : 'var(--text-faint)'
                              }}
                            >
                              {ex.emoji} {v}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className="font-display text-2xl leading-none"
                        style={{ color: done ? 'var(--primary)' : 'var(--text)' }}
                      >
                        {total}
                      </div>
                      <div className="text-[10px] text-faint">{t('history.totalShort')}</div>
                    </div>
                  </button>
                );
              })}
          </div>
        </div>

        <div className="text-center text-xs text-faint">
          {t('history.hint')}
        </div>
      </ScreenContainer>

      <DayDetailModal
        open={selectedDay !== null}
        date={selectedDay}
        log={selectedDay ? stats.logs[selectedDay] : undefined}
        onClose={() => setSelectedDay(null)}
      />
    </>
  );
}
