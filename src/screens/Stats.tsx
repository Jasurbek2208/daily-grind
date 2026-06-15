import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLayoutContext } from '@/components/layout/AppLayout';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { TrendChart } from '@/components/charts/TrendChart';
import { WeekComparisonChart } from '@/components/charts/WeekComparisonChart';
import { DayOfWeekChart } from '@/components/charts/DayOfWeekChart';
import { ProteinTrendChart } from '@/components/charts/ProteinTrendChart';
import { ExerciseSparkline } from '@/components/charts/ExerciseSparkline';
import { EXERCISES, getExerciseName } from '@/config/exercises';
import { clamp, formatNumber } from '@/lib/utils';
import { lastNDays } from '@/lib/dates';
import type { Insight } from '@/types';

const INSIGHT_TONE: Record<string, { bg: string; color: string }> = {
  positive: { bg: '#22c55e22', color: '#22c55e' },
  warning: { bg: '#f59e0b22', color: '#f59e0b' },
  celebrate: { bg: '#ec489922', color: '#ec4899' },
  neutral: { bg: 'var(--dim)', color: 'var(--text-dim)' }
};

export function Stats() {
  const { t } = useTranslation();
  const { stats } = useLayoutContext();
  const [trendDays, setTrendDays] = useState<7 | 14 | 30>(30);

  // Per-exercise sparkline data (last 14 days)
  const sparklineDays = useMemo(() => lastNDays(14), []);

  const trendLabels = { 7: t('stats.trend.selector.week'), 14: t('stats.trend.selector.twoWeeks'), 30: t('stats.trend.selector.month') } as const;

  return (
    <ScreenContainer
      title={t('stats.title')}
      subtitle={t('stats.subtitle')}
    >
      {/* Overview cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <StatCard emoji="🔥" value={stats.currentStreak} label={`${t('stats.overview.streak')} (${t('stats.overview.streakUnit')})`} color="#f59e0b" />
        <StatCard emoji="⭐" value={stats.bestStreak} label={t('stats.overview.bestStreak')} color="var(--primary)" />
        <StatCard
          emoji="✅"
          value={`${Math.round(stats.completionRate * 100)}%`}
          label={t('stats.overview.completionRate')}
          color="#3b82f6"
        />
        <StatCard emoji="📆" value={stats.activeDays} label={t('stats.overview.activeDays')} color="#8b5cf6" />
      </div>

      {/* Total reps */}
      <div className="card p-5 text-center">
        <div className="section-label mb-1">{t('stats.totalReps.label')}</div>
        <div className="font-display text-5xl text-primary leading-none">
          {formatNumber(stats.totalReps)}
        </div>
        <div className="text-xs text-faint mt-1">{t('stats.totalReps.sublabel')}</div>
      </div>

      {/* Combined training + nutrition balance */}
      <div
        className="card p-4"
        style={{
          background: 'linear-gradient(135deg, var(--card), rgba(139, 92, 246, 0.06))',
          borderColor: '#8b5cf644'
        }}
      >
        <div className="section-label mb-1">⚖️ {t('stats.combined.title')}</div>
        <div className="text-xs text-faint mb-3">{t('stats.combined.subtitle')}</div>
        <div className="grid grid-cols-2 gap-2.5">
          <MiniStat
            emoji="🏆"
            value={stats.completedDays}
            label={t('stats.combined.workoutDays')}
            color="var(--primary)"
          />
          <MiniStat
            emoji="🍽️"
            value={stats.nutrition.daysLogged}
            label={t('stats.combined.nutritionDays')}
            color="#8b5cf6"
          />
          <MiniStat
            emoji="🥩"
            value={`${stats.nutrition.avgProtein}${t('common.grams')}`}
            label={t('stats.combined.avgProtein')}
            color="#8b5cf6"
          />
          <MiniStat
            emoji="🔥"
            value={formatNumber(stats.nutrition.avgKcal)}
            label={t('stats.combined.avgKcal')}
            color="#f59e0b"
          />
        </div>
        {/* Perfect days = workout done + protein hit */}
        <div
          className="mt-2.5 flex items-center gap-3 p-3 rounded-xl"
          style={{ background: stats.nutrition.perfectDays > 0 ? '#22c55e1a' : 'var(--dim)' }}
        >
          <span className="text-2xl shrink-0">🌟</span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold">{t('stats.combined.perfectDays.title')}</div>
            <div className="text-[11px] text-faint">{t('stats.combined.perfectDays.hint')}</div>
          </div>
          <span
            className="font-display text-3xl leading-none shrink-0"
            style={{ color: stats.nutrition.perfectDays > 0 ? '#22c55e' : 'var(--text-faint)' }}
          >
            {stats.nutrition.perfectDays}
          </span>
        </div>
      </div>

      {/* Trend chart with day selector */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="section-label">📈 {t('stats.trend.title')}</div>
            <div className="text-xs text-faint mt-0.5">{t('stats.trend.subtitle')}</div>
          </div>
          <div
            className="flex items-center gap-1 p-1 rounded-lg"
            style={{ background: 'var(--dim)' }}
          >
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                onClick={() => setTrendDays(d)}
                className="px-2.5 py-1 rounded-md text-[11px] font-bold transition-all"
                style={{
                  background: trendDays === d ? 'var(--primary)' : 'transparent',
                  color: trendDays === d ? '#000' : 'var(--text-faint)'
                }}
              >
                {trendLabels[d]}
              </button>
            ))}
          </div>
        </div>
        <TrendChart logs={stats.logs} days={trendDays} />
      </div>

      {/* Protein trend (nutrition side of the combined analysis) */}
      {stats.macroTargets && (
        <div className="card p-4">
          <div className="section-label mb-1">🥩 {t('stats.proteinTrend.title')}</div>
          <div className="text-xs text-faint mb-3">
            {t('stats.proteinTrend.subtitle', { value: stats.macroTargets.protein })}
          </div>
          <ProteinTrendChart logs={stats.logs} targetProtein={stats.macroTargets.protein} />
        </div>
      )}

      {/* Smart insights */}
      {stats.insights.length > 0 && (
        <div className="card p-4">
          <div className="section-label mb-3">🧠 {t('stats.insights.title')}</div>
          <div className="space-y-2">
            {stats.insights.slice(0, 5).map((ins) => (
              <InsightCard key={ins.id} insight={ins} />
            ))}
          </div>
        </div>
      )}

      {/* Per-exercise breakdown with sparklines */}
      <div className="card p-4">
        <div className="section-label mb-1">{t('stats.perExercise.title')}</div>
        <div className="text-xs text-faint mb-4">{t('stats.perExercise.subtitle')}</div>
        <div className="space-y-4">
          {EXERCISES.map((ex) => {
            const exStats = stats.perExercise[ex.id];
            const rate = exStats.daysActive > 0
              ? clamp((exStats.daysCompleted / exStats.daysActive) * 100, 0, 100)
              : 0;
            const values = sparklineDays.map(
              (d) => stats.logs[d]?.exercises?.[ex.id] ?? 0
            );

            return (
              <div key={ex.id}>
                <div className="flex items-center gap-3 mb-1.5">
                  <span className="text-lg shrink-0">{ex.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <span className="font-bold text-sm">{getExerciseName(t, ex.id)}</span>
                      <span className="text-xs text-faint">
                        {t('common.best')}:{' '}
                        <b style={{ color: ex.color }}>
                          {exStats.bestDay}
                        </b>{' '}
                        · {Math.round(rate)}%
                      </span>
                    </div>
                  </div>
                </div>
                <ExerciseSparkline
                  values={values}
                  target={ex.target}
                  color={ex.color}
                  height={32}
                />
                <div className="flex justify-between text-[10px] mt-1.5" style={{ color: 'var(--text-faint)' }}>
                  <span>{t('stats.perExercise.totalReps', { value: formatNumber(exStats.totalReps) })}</span>
                  <span>{exStats.daysCompleted}/{exStats.daysActive} {t('common.days')} {t('common.completed')}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Week comparison */}
      <div className="card p-4">
        <div className="section-label mb-1">📊 {t('stats.weekComparison.title')}</div>
        <div className="text-xs text-faint mb-3">{t('stats.weekComparison.subtitle')}</div>
        <WeekComparisonChart logs={stats.logs} />
      </div>

      {/* Day of week distribution */}
      <div className="card p-4">
        <div className="section-label mb-1">🌐 {t('stats.dayOfWeek.title')}</div>
        <div className="text-xs text-faint mb-3">{t('stats.dayOfWeek.subtitle')}</div>
        <DayOfWeekChart logs={stats.logs} />
      </div>
    </ScreenContainer>
  );
}

function StatCard({
  emoji,
  value,
  label,
  color
}: {
  emoji: string;
  value: string | number;
  label: string;
  color: string;
}) {
  return (
    <div className="card p-4 text-center">
      <div className="text-2xl mb-1 leading-none">{emoji}</div>
      <div className="font-display text-2xl leading-none" style={{ color }}>
        {value}
      </div>
      <div className="text-[10px] text-faint mt-1">{label}</div>
    </div>
  );
}

function MiniStat({
  emoji,
  value,
  label,
  color
}: {
  emoji: string;
  value: string | number;
  label: string;
  color: string;
}) {
  return (
    <div className="rounded-xl p-3 text-center" style={{ background: 'var(--dim)' }}>
      <div className="text-lg mb-0.5 leading-none">{emoji}</div>
      <div className="font-display text-xl leading-none" style={{ color }}>
        {value}
      </div>
      <div className="text-[10px] text-faint mt-1">{label}</div>
    </div>
  );
}

function InsightCard({ insight }: { insight: Insight }) {
  const tone = INSIGHT_TONE[insight.tone] ?? INSIGHT_TONE.neutral!;
  return (
    <div
      className="flex gap-3 p-3 rounded-xl"
      style={{ background: tone.bg }}
    >
      <span className="text-lg shrink-0">{insight.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold mb-0.5" style={{ color: tone.color }}>
          {insight.title}
        </div>
        <div
          className="text-sm leading-snug"
          style={{ color: 'var(--text-dim)' }}
          dangerouslySetInnerHTML={{
            __html: insight.body.replace(
              /\*\*(.+?)\*\*/g,
              '<b style="color: var(--text)">$1</b>'
            )
          }}
        />
      </div>
    </div>
  );
}
