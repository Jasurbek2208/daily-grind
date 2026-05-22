import { useMemo } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  PolarRadiusAxis
} from 'recharts';
import { dayOfWeekDistribution } from '@/lib/stats';
import type { DayLog } from '@/types';

interface Props {
  logs: Record<string, DayLog>;
  height?: number;
}

const DAY_LABELS = ['Yak', 'Du', 'Se', 'Cho', 'Pay', 'Ju', 'Sha'];

export function DayOfWeekChart({ logs, height = 220 }: Props) {
  const data = useMemo(() => {
    const { averages, totals, counts } = dayOfWeekDistribution(logs);
    return DAY_LABELS.map((day, i) => ({
      day,
      avg: Math.round(averages[i] ?? 0),
      total: totals[i] ?? 0,
      count: counts[i] ?? 0
    }));
  }, [logs]);

  const hasData = data.some((d) => d.avg > 0);
  if (!hasData) {
    return (
      <div
        className="flex flex-col items-center justify-center py-8 text-center"
        style={{ color: 'var(--text-faint)' }}
      >
        <div className="text-3xl mb-2">📅</div>
        <div className="text-xs">Yetarli ma'lumot to'planmadi</div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} margin={{ top: 8, right: 20, bottom: 8, left: 20 }}>
        <PolarGrid stroke="var(--border)" />
        <PolarAngleAxis
          dataKey="day"
          tick={{ fontSize: 11, fill: 'var(--text-dim)', fontWeight: 600 }}
        />
        <PolarRadiusAxis
          tick={{ fontSize: 9, fill: 'var(--text-faint)' }}
          axisLine={false}
        />
        <Radar
          name="O'rtacha"
          dataKey="avg"
          stroke="#00e5a0"
          fill="#00e5a0"
          fillOpacity={0.35}
          strokeWidth={2}
          dot={{ fill: '#00e5a0', strokeWidth: 0, r: 3 }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
