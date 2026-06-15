import { useTranslation } from 'react-i18next';
import type { TooltipContentProps } from 'recharts';

interface Props extends Partial<TooltipContentProps<number, string>> {
  unit?: string;
  /** Override the label color */
  labelColor?: string;
}

export function ChartTooltip({ active, payload, label, unit, labelColor }: Props) {
  const { t } = useTranslation();
  const resolvedUnit = unit ?? t('common.reps');
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div
      className="rounded-xl px-3 py-2 text-xs shadow-lg"
      style={{
        background: 'var(--card-elev)',
        border: '1.5px solid var(--primary)',
        color: 'var(--text)'
      }}
    >
      <div
        className="font-bold mb-1"
        style={{ color: labelColor ?? 'var(--text)' }}
      >
        {label}
      </div>
      {payload.map((p) => (
        <div
          key={p.dataKey as string}
          className="flex items-center gap-2 font-semibold"
          style={{ color: p.color as string }}
        >
          <div
            className="w-2 h-2 rounded-sm"
            style={{ background: p.color as string }}
          />
          <span>
            {p.value} {resolvedUnit}
          </span>
        </div>
      ))}
    </div>
  );
}
