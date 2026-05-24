import { useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, MoreHorizontal, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Exercise } from '@/types';
import { useLongPress, vibrate } from '@/hooks/useLongPress';

interface Props {
  exercise: Exercise;
  currentValue: number;
  /** Called for every rep added/removed (single or rapid) */
  onAdd: (delta: number) => void;
  /** Toggle the form-tips panel */
  onToggleTips: () => void;
  /** Toggle the custom-input panel */
  onToggleCustom: () => void;
  tipsOpen: boolean;
  customOpen: boolean;
}

export function RepControls({
  exercise,
  currentValue,
  onAdd,
  onToggleTips,
  onToggleCustom,
  tipsOpen,
  customOpen
}: Props) {
  const { t } = useTranslation();
  const [pressing, setPressing] = useState(false);

  // Long-press +1 → rapid increment
  const plusOne = useLongPress({
    onClick: () => {
      vibrate(20);
      onAdd(1);
    },
    onLongPressStart: () => {
      setPressing(true);
      vibrate(40);
      onAdd(1); // first tick immediately when long-press starts
    },
    onLongPressTick: () => {
      onAdd(1);
    },
    onLongPressEnd: () => {
      setPressing(false);
      vibrate(20);
    },
    longPressDelay: 380,
    tickInterval: 110
  });

  return (
    <div>
      {/* Primary row: -1 | +1 (long-press) | +5 | +10 | +25 */}
      <div className="grid grid-cols-[44px_minmax(0,1.5fr)_56px_56px_56px] gap-1.5">
        <button
          onClick={() => {
            vibrate(15);
            onAdd(-1);
          }}
          disabled={currentValue === 0}
          className="h-12 rounded-xl font-bold text-base disabled:opacity-30 active:scale-90 transition-transform flex items-center justify-center"
          style={{
            background: 'var(--dim)',
            border: '1.5px solid var(--border)',
            color: 'var(--text-dim)',
            touchAction: 'manipulation'
          }}
          aria-label={t('common.delete')}
        >
          <Minus size={18} strokeWidth={2.8} />
        </button>

        <motion.button
          {...plusOne}
          animate={pressing ? { scale: 1.06 } : { scale: 1 }}
          transition={{ duration: 0.15 }}
          className="h-12 rounded-xl font-bold text-lg flex items-center justify-center relative overflow-hidden"
          style={{
            background: exercise.color,
            color: '#000',
            touchAction: 'manipulation',
            boxShadow: pressing
              ? `0 0 0 4px ${exercise.color}44, 0 8px 24px ${exercise.color}55`
              : 'none',
            transition: 'box-shadow 0.15s'
          }}
          aria-label={t('today.exercise.addReps')}
        >
          +1
          {pressing && (
            <motion.span
              key={Date.now()}
              initial={{ opacity: 0.6, scale: 1 }}
              animate={{ opacity: 0, scale: 1.4 }}
              transition={{ duration: 0.4, repeat: Infinity }}
              className="absolute inset-0 rounded-xl"
              style={{ background: '#fff' }}
            />
          )}
        </motion.button>

        <QuickButton color={exercise.color} onClick={() => { vibrate(20); onAdd(5); }}>+5</QuickButton>
        <QuickButton color={exercise.color} onClick={() => { vibrate(20); onAdd(10); }}>+10</QuickButton>
        <QuickButton color={exercise.color} onClick={() => { vibrate(20); onAdd(25); }}>+25</QuickButton>
      </div>

      {/* Secondary row: tips toggle + more (custom input) */}
      <div className="flex gap-1.5 mt-2">
        <button
          onClick={onToggleTips}
          className="flex-1 h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
          style={{
            background: tipsOpen ? `${exercise.color}22` : 'var(--dim)',
            color: tipsOpen ? exercise.color : 'var(--text-faint)',
            border: '1.5px solid var(--border)'
          }}
        >
          <Info size={13} />
          {tipsOpen ? t('common.close') : t('today.exercise.formTips')}
        </button>
        <button
          onClick={onToggleCustom}
          className="px-3 h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
          style={{
            background: customOpen ? `${exercise.color}22` : 'var(--dim)',
            color: customOpen ? exercise.color : 'var(--text-faint)',
            border: '1.5px solid var(--border)'
          }}
          aria-label={t('today.exercise.customInput')}
        >
          <MoreHorizontal size={14} />
        </button>
      </div>
    </div>
  );
}

function QuickButton({
  color,
  onClick,
  children
}: {
  color: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="h-12 rounded-xl font-bold text-xs active:scale-90 transition-transform"
      style={{
        background: `${color}1f`,
        border: `1.5px solid ${color}55`,
        color,
        touchAction: 'manipulation'
      }}
    >
      {children}
    </button>
  );
}
