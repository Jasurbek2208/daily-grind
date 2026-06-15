import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { lastNDays, fromDateKey } from '@/lib/dates';
import { totalRepsForDay } from '@/lib/stats';
import type { DayLog } from '@/types';
import { ChartTooltip } from './ChartTooltip';

interface Props {
  logs: Record<string, DayLog>;
  days?: number;
  height?: number;
}

export function TrendChart({ logs, days = 30, height = 180 }: Props) {
  const { t } = useTranslation();
  const data = useMemo(() => {
    return lastNDays(days).map((d) => {
      const date = fromDateKey(d);
      return {
        date: d,
        label: `${date.getDate()}/${date.getMonth() + 1}`,
        reps: totalRepsForDay(logs[d])
      };
    });
  }, [logs, days]);

  const hasData = data.some((d) => d.reps > 0);

  if (!hasData) {
    return (
      <div
        className="flex flex-col items-center justify-center py-8 text-center"
        style={{ color: 'var(--text-faint)' }}
      >
        <div className="text-3xl mb-2">📊</div>
        <div className="text-xs">{t('stats.noData')}</div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00e5a0" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#00e5a0" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 5"
          stroke="var(--border)"
          vertical={false}
        />
        <XAxis
          dataKey="label"
          stroke="var(--text-faint)"
          tick={{ fontSize: 10, fill: 'var(--text-faint)' }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
          minTickGap={20}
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
          cursor={{ stroke: 'var(--primary)', strokeWidth: 1, strokeDasharray: '3 3' }}
        />
        <Area
          type="monotone"
          dataKey="reps"
          stroke="#00e5a0"
          strokeWidth={2.5}
          fill="url(#trendGrad)"
          dot={{ fill: '#00e5a0', strokeWidth: 0, r: 2.5 }}
          activeDot={{
            fill: '#00e5a0',
            stroke: 'var(--card)',
            strokeWidth: 2.5,
            r: 5
          }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
