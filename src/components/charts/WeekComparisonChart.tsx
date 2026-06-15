import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid
} from 'recharts';
import { subDays } from 'date-fns';
import { toDateKey } from '@/lib/dates';
import { totalRepsForDay } from '@/lib/stats';
import type { DayLog } from '@/types';
import { ChartTooltip } from './ChartTooltip';

interface Props {
  logs: Record<string, DayLog>;
  height?: number;
}

const LABEL_KEYS = [
  'stats.weekComparison.labels.threeWeeksAgo',
  'stats.weekComparison.labels.twoWeeksAgo',
  'stats.weekComparison.labels.lastWeek',
  'stats.weekComparison.labels.thisWeek'
] as const;
const COLORS = ['#5a5a80', '#7a7aa0', '#00c98a', '#00e5a0'];

export function WeekComparisonChart({ logs, height = 180 }: Props) {
  const { t } = useTranslation();
  const data = useMemo(() => {
    const weeks: { label: string; reps: number; color: string }[] = [];
    for (let w = 3; w >= 0; w--) {
      let total = 0;
      for (let d = 0; d < 7; d++) {
        const key = toDateKey(subDays(new Date(), w * 7 + d));
        total += totalRepsForDay(logs[key]);
      }
      weeks.push({
        label: t(LABEL_KEYS[3 - w]!),
        reps: total,
        color: COLORS[3 - w]!
      });
    }
    return weeks;
  }, [logs, t]);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 5" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="label"
          stroke="var(--text-faint)"
          tick={{ fontSize: 9, fill: 'var(--text-faint)' }}
          tickLine={false}
          axisLine={false}
          interval={0}
        />
        <YAxis
          stroke="var(--text-faint)"
          tick={{ fontSize: 10, fill: 'var(--text-faint)' }}
          tickLine={false}
          axisLine={false}
          width={36}
        />
        <Tooltip
          content={<ChartTooltip unit={t('common.reps')} />}
          cursor={{ fill: 'var(--dim)' }}
        />
        <Bar dataKey="reps" radius={[6, 6, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
