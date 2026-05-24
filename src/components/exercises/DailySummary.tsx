import { motion } from 'framer-motion';
import { Flame, Award, Activity } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { clamp } from '@/lib/utils';

interface Props {
  totalReps: number;
  targetReps: number;
  exercisesCompleted: number;
  exercisesTotal: number;
  currentStreak: number;
  bestStreak: number;
}

function getMessageKey(pct: number, done: boolean): { key: string; emoji: string } {
  if (done) return { key: 'today.summary.perfect', emoji: '🎉' };
  if (pct === 0) return { key: 'today.summary.justStarted', emoji: '🚀' };
  if (pct < 25) return { key: 'today.summary.keepGoing', emoji: '💪' };
  if (pct < 50) return { key: 'today.summary.keepGoing', emoji: '🔥' };
  if (pct < 75) return { key: 'today.summary.halfwayThere', emoji: '⚡' };
  return { key: 'today.summary.almostThere', emoji: '🎯' };
}

export function DailySummary({
  totalReps,
  targetReps,
  exercisesCompleted,
  exercisesTotal,
  currentStreak,
  bestStreak
}: Props) {
  const { t } = useTranslation();
  const pct = clamp((totalReps / Math.max(targetReps, 1)) * 100, 0, 100);
  const allDone = exercisesCompleted === exercisesTotal && exercisesTotal > 0;
  const msg = getMessageKey(pct, allDone);

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card p-4 relative overflow-hidden"
      style={{
        background: allDone
          ? 'linear-gradient(135deg, var(--card), rgba(0, 229, 160, 0.08))'
          : 'var(--card)',
        borderColor: allDone ? 'var(--primary)' : 'var(--border)',
        boxShadow: allDone ? '0 0 0 1px var(--primary), var(--shadow-lg)' : 'var(--shadow)'
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0">
          <div className="section-label mb-1.5">{t('today.title')}</div>
          <div className="text-sm font-bold flex items-center gap-2">
            <span className="text-lg leading-none">{msg.emoji}</span>
            {t(msg.key)}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div
            className="font-display text-4xl leading-none"
            style={{ color: allDone ? 'var(--primary)' : 'var(--text)' }}
          >
            {Math.round(pct)}%
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="h-3 rounded-full overflow-hidden mb-3"
        style={{ background: 'var(--dim)' }}
      >
        <motion.div
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="h-full rounded-full relative"
          style={{
            background: allDone
              ? 'linear-gradient(90deg, var(--primary), #00c98a, var(--primary))'
              : 'linear-gradient(90deg, var(--primary), #00c98a)',
            boxShadow: pct > 0 ? '0 0 8px rgba(0, 229, 160, 0.5)' : 'none'
          }}
        />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat
          icon={<Activity size={14} />}
          value={`${totalReps}`}
          subValue={`/ ${targetReps}`}
          label={t('common.reps')}
          color="var(--primary)"
        />
        <Stat
          icon={<Flame size={14} />}
          value={currentStreak.toString()}
          subValue={t('common.days')}
          label={t('history.streak.label')}
          color={currentStreak > 0 ? '#f59e0b' : 'var(--text-faint)'}
        />
        <Stat
          icon={<Award size={14} />}
          value={`${exercisesCompleted}`}
          subValue={`/ ${exercisesTotal}`}
          label={t('common.completed')}
          color={allDone ? 'var(--primary)' : 'var(--text-dim)'}
        />
      </div>

      {bestStreak > currentStreak && bestStreak > 0 && (
        <div className="text-[10px] text-faint text-center mt-2">
          {t('today.streakCard.best')}: <b className="text-primary">{bestStreak} {t('common.days')}</b>
        </div>
      )}
    </motion.div>
  );
}

function Stat({
  icon,
  value,
  subValue,
  label,
  color
}: {
  icon: React.ReactNode;
  value: string;
  subValue: string;
  label: string;
  color: string;
}) {
  return (
    <div
      className="rounded-xl py-2 px-1"
      style={{ background: 'var(--dim)' }}
    >
      <div className="flex items-center justify-center gap-1 mb-0.5" style={{ color }}>
        {icon}
      </div>
      <div className="leading-none">
        <span className="font-display text-xl" style={{ color }}>
          {value}
        </span>
        <span className="text-[10px] text-faint ml-0.5">{subValue}</span>
      </div>
      <div className="text-[9px] text-faint mt-1 uppercase tracking-wide font-semibold">
        {label}
      </div>
    </div>
  );
}
