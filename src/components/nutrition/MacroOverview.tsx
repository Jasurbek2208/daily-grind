import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { clamp } from '@/lib/utils';
import type { MacroTargets, MacroTotals } from '@/lib/macros';

interface Props {
  macros: MacroTotals;
  targets: MacroTargets;
}

export function MacroOverview({ macros, targets }: Props) {
  const { t } = useTranslation();

  const stats: { key: keyof MacroTotals; label: string; unit: string; emoji: string; color: string }[] = [
    { key: 'kcal',    label: t('nutrition.macro.calories'), unit: 'kcal',          emoji: '🔥', color: '#f59e0b' },
    { key: 'carbs',   label: t('nutrition.macro.carbs'),    unit: t('common.grams'), emoji: '🍞', color: '#0ea5e9' },
    { key: 'fat',     label: t('nutrition.macro.fat'),      unit: t('common.grams'), emoji: '🥑', color: '#84cc16' }
  ];

  const proteinPct = clamp((macros.protein / Math.max(targets.protein, 1)) * 100, 0, 100);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - proteinPct / 100);

  return (
    <div className="card p-5">
      {/* Protein ring (focal) */}
      <div className="flex items-center gap-5 mb-5">
        <div className="relative shrink-0">
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke="var(--dim)"
              strokeWidth="11"
            />
            <motion.circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              transform="rotate(-90 70 70)"
              style={{
                filter: proteinPct >= 100 ? 'drop-shadow(0 0 8px #8b5cf688)' : 'none'
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div
              className="font-display text-4xl leading-none"
              style={{ color: proteinPct >= 100 ? '#8b5cf6' : 'var(--text)' }}
            >
              {Math.round(macros.protein)}
            </div>
            <div className="text-[10px] text-faint mt-0.5">/ {targets.protein}{t('common.grams')}</div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="section-label mb-1">🥩 {t('nutrition.macro.protein')}</div>
          <div className="font-display text-2xl" style={{ color: '#8b5cf6' }}>
            {Math.round(proteinPct)}%
          </div>
          <div className="text-xs text-faint mt-1">
            {t('common.remaining')}:{' '}
            <b style={{ color: '#8b5cf6' }}>
              {Math.max(0, Math.round(targets.protein - macros.protein))}{t('common.grams')}
            </b>
          </div>
          {proteinPct >= 100 && (
            <div className="text-[10px] font-bold mt-1.5" style={{ color: '#8b5cf6' }}>
              {t('nutrition.macro.completed')}
            </div>
          )}
        </div>
      </div>

      {/* Secondary macros */}
      <div className="grid grid-cols-3 gap-2">
        {stats.map((stat) => {
          const value = macros[stat.key];
          const target = targets[stat.key];
          const pct = clamp((value / Math.max(target, 1)) * 100, 0, 100);
          return (
            <div
              key={stat.key}
              className="rounded-xl p-2.5"
              style={{ background: 'var(--dim)' }}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-sm leading-none">{stat.emoji}</span>
                <span className="text-[10px] font-bold uppercase tracking-wide text-faint">
                  {stat.label}
                </span>
              </div>
              <div className="leading-none mb-1">
                <span
                  className="font-display text-lg"
                  style={{ color: stat.color }}
                >
                  {Math.round(value)}
                </span>
                <span className="text-[10px] text-faint">
                  /{target}
                  {stat.unit !== 'kcal' && stat.unit}
                </span>
              </div>
              <div
                className="h-1 rounded-full overflow-hidden"
                style={{ background: 'var(--card-elev)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: stat.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
