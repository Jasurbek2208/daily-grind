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
  ReferenceLine,
  CartesianGrid
} from 'recharts';
import { lastNDays, shortDay } from '@/lib/dates';
import { sumMacros } from '@/lib/macros';
import type { DayLog } from '@/types';
import { ChartTooltip } from '../charts/ChartTooltip';

interface Props {
  logs: Record<string, DayLog>;
  targetProtein: number;
  height?: number;
}

export function ProteinTrendChart({ logs, targetProtein, height = 160 }: Props) {
  const { t } = useTranslation();
  const data = useMemo(() => {
    return lastNDays(7).map((d) => {
      const protein = Math.round(sumMacros(logs[d]?.foodEntries).protein);
      return {
        date: d,
        label: shortDay(d),
        protein,
        met: protein >= targetProtein
      };
    });
  }, [logs, targetProtein]);

  const hasData = data.some((d) => d.protein > 0);

  if (!hasData) {
    return (
      <div
        className="text-center py-6 text-xs"
        style={{ color: 'var(--text-faint)' }}
      >
        {t('stats.noData')}
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 16, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 5" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: 'var(--text-faint)' }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: 'var(--text-faint)' }}
          width={36}
        />
        <Tooltip content={<ChartTooltip unit={t('common.grams')} />} cursor={{ fill: 'var(--dim)' }} />
        <ReferenceLine
          y={targetProtein}
          stroke="#8b5cf6"
          strokeDasharray="3 3"
          strokeOpacity={0.5}
          label={{
            value: `${targetProtein}g`,
            fontSize: 9,
            fill: '#8b5cf6',
            position: 'right'
          }}
        />
        <Bar dataKey="protein" radius={[5, 5, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.met ? '#8b5cf6' : '#8b5cf680'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
