import { useMemo, useState } from 'react';
import { Flame, Award, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLayoutContext } from '@/components/layout/AppLayout';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { HeatmapCalendar } from '@/components/history/HeatmapCalendar';
import { DayDetailModal } from '@/components/history/DayDetailModal';
import { lastNDays, fullDay, fromDateKey, toDateKey } from '@/lib/dates';
import { totalRepsForDay, isDayCompleted } from '@/lib/stats';
import { sumMacros } from '@/lib/macros';
import { EXERCISE_MAP } from '@/config/exercises';

export function History() {
  const { t } = useTranslation();
  const { stats } = useLayoutContext();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const todayKey = toDateKey();

  // Quick aggregate for last 28 days
  const last28 = lastNDays(28);
  const last28Reps = last28.reduce((s, d) => s + totalRepsForDay(stats.logs[d]), 0);
  const last28Complete = last28.filter((d) => isDayCompleted(stats.logs[d])).length;

  // ── Last 30-day summary (training + nutrition) ──
  const monthSummary = useMemo(() => {
    const days = lastNDays(30);
    let reps = 0;
    let completed = 0;
    let active = 0;
    let proteinTotal = 0;
    let proteinDays = 0;
    for (const d of days) {
      const log = stats.logs[d];
      const r = totalRepsForDay(log);
      if (r > 0) active++;
      reps += r;
      if (isDayCompleted(log)) completed++;
      const p = sumMacros(log?.foodEntries).protein;
      if (p > 0) {
        proteinTotal += p;
        proteinDays++;
      }
    }
    return {
      reps,
      completed,
      active,
      avgProtein: proteinDays > 0 ? Math.round(proteinTotal / proteinDays) : 0
    };
  }, [stats.logs]);

  // Expandable recent-days list (7 default → 30)
  const visibleDays = lastNDays(showAll ? 30 : 7).slice().reverse();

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

        {/* 30-day summary */}
        <div className="card p-4">
          <div className="section-label mb-3">📈 {t('history.month.title')}</div>
          <div className="grid grid-cols-4 gap-2">
            <MonthStat value={monthSummary.reps.toLocaleString()} label={t('history.month.reps')} color="var(--primary)" />
            <MonthStat value={monthSummary.completed} label={t('history.month.completed')} color="#22c55e" />
            <MonthStat value={monthSummary.active} label={t('history.month.active')} color="#3b82f6" />
            <MonthStat value={`${monthSummary.avgProtein}${t('common.grams')}`} label={t('history.month.avgProtein')} color="#8b5cf6" />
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

        {/* Recent days (expandable) */}
        <div className="card p-5">
          <div className="section-label mb-3">
            {showAll ? t('history.allDays', { count: 30 }) : t('history.lastDays')}
          </div>
          <div className="space-y-2">
            {visibleDays.map((day) => {
              const log = stats.logs[day];
              const total = totalRepsForDay(log);
              const isToday = day === todayKey;
              const done = isDayCompleted(log);
              const date = fromDateKey(day);
              const protein = Math.round(sumMacros(log?.foodEntries).protein);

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
                      {protein > 0 && (
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                          style={{ background: '#8b5cf633', color: '#8b5cf6' }}
                        >
                          🥩 {protein}{t('common.grams')}
                        </span>
                      )}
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

          <button
            onClick={() => setShowAll((v) => !v)}
            className="w-full mt-3 h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
            style={{ background: 'var(--dim)', color: 'var(--text-dim)' }}
          >
            {showAll ? t('history.showLess') : t('history.showMore')}
            <ChevronDown
              size={14}
              style={{ transform: showAll ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
            />
          </button>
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

function MonthStat({ value, label, color }: { value: string | number; label: string; color: string }) {
  return (
    <div className="rounded-xl p-2.5 text-center" style={{ background: 'var(--dim)' }}>
      <div className="font-display text-lg leading-none" style={{ color }}>
        {value}
      </div>
      <div className="text-[9px] text-faint mt-1 leading-tight">{label}</div>
    </div>
  );
}
