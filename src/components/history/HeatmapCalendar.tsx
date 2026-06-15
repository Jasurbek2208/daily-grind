import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { startOfWeek, addDays, isSameDay, isFuture, format } from 'date-fns';
import { toDateKey } from '@/lib/dates';
import { totalRepsForDay } from '@/lib/stats';
import { EXERCISES } from '@/config/exercises';
import type { DayLog } from '@/types';
import { clamp } from '@/lib/utils';

interface Props {
  logs: Record<string, DayLog>;
  onDayClick: (date: string) => void;
}

// Calendar grid is Monday-first
const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

/**
 * 4-week calendar grid aligned to weekday columns.
 * Future days (after today, in current week) are shown faded and disabled.
 */
export function HeatmapCalendar({ logs, onDayClick }: Props) {
  const { t } = useTranslation();
  const today = new Date();
  const todayKey = toDateKey(today);

  // Compute approximate max total for color scaling (sum of all exercise targets)
  const maxTotal = useMemo(() => EXERCISES.reduce((s, ex) => s + ex.target, 0), []);

  // Build 4 weeks of days ending with the current week (Monday-Sunday)
  const cells = useMemo(() => {
    const currentMonday = startOfWeek(today, { weekStartsOn: 1 });
    const startMonday = addDays(currentMonday, -21); // 3 weeks before current → 4 weeks total

    const result: { date: Date; key: string; isFuture: boolean; isToday: boolean }[] = [];
    for (let i = 0; i < 28; i++) {
      const d = addDays(startMonday, i);
      result.push({
        date: d,
        key: toDateKey(d),
        isFuture: isFuture(d) && !isSameDay(d, today),
        isToday: isSameDay(d, today)
      });
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayKey]); // re-compute only when the calendar day changes

  function colorFor(total: number): string {
    if (total === 0) return 'var(--dim)';
    const pct = clamp(total / maxTotal, 0, 1);
    if (pct < 0.2) return '#00e5a022';
    if (pct < 0.45) return '#00e5a055';
    if (pct < 0.75) return '#00e5a0aa';
    if (pct < 1) return '#00e5a0dd';
    return '#00e5a0';
  }

  return (
    <div>
      {/* Day-of-week header */}
      <div className="grid grid-cols-7 gap-1.5 mb-2">
        {DAY_KEYS.map((key) => (
          <div
            key={key}
            className="text-[10px] text-center font-bold"
            style={{ color: 'var(--text-faint)' }}
          >
            {t(`stats.days.${key}`)}
          </div>
        ))}
      </div>

      {/* Cells */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((cell, i) => {
          const log = logs[cell.key];
          const total = totalRepsForDay(log);
          const bg = cell.isFuture ? 'var(--dim)' : colorFor(total);

          return (
            <motion.button
              key={cell.key}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.01, duration: 0.2 }}
              whileTap={{ scale: cell.isFuture ? 1 : 0.9 }}
              onClick={() => !cell.isFuture && onDayClick(cell.key)}
              disabled={cell.isFuture}
              aria-label={`${format(cell.date, 'd MMMM')}: ${t('history.heatmap.total', { count: total })}`}
              className="aspect-square rounded-md relative transition-transform"
              style={{
                background: bg,
                opacity: cell.isFuture ? 0.3 : 1,
                outline: cell.isToday ? '2px solid var(--primary)' : 'none',
                outlineOffset: '2px',
                cursor: cell.isFuture ? 'default' : 'pointer'
              }}
            >
              <span
                className="absolute inset-0 flex items-center justify-center text-[9px] font-bold"
                style={{
                  color: total > 0 && !cell.isFuture ? '#0a0a20' : 'var(--text-faint)',
                  opacity: cell.isFuture ? 0.5 : 0.85
                }}
              >
                {cell.date.getDate()}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-1.5 mt-3">
        <span className="text-[10px]" style={{ color: 'var(--text-faint)' }}>
          {t('history.heatmap.less')}
        </span>
        {['var(--dim)', '#00e5a022', '#00e5a055', '#00e5a0aa', '#00e5a0'].map((c) => (
          <div
            key={c}
            className="w-3 h-3 rounded-sm"
            style={{ background: c, border: c === 'var(--dim)' ? '1px solid var(--border)' : 'none' }}
          />
        ))}
        <span className="text-[10px]" style={{ color: 'var(--text-faint)' }}>
          {t('history.heatmap.more')}
        </span>
      </div>
    </div>
  );
}
