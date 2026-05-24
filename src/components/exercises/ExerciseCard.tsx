import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Exercise } from '@/types';
import { clamp } from '@/lib/utils';
import { vibrate } from '@/hooks/useLongPress';
import { getExerciseName, getExerciseMuscles, getExerciseUnit } from '@/config/exercises';
import { Confetti } from './Confetti';
import { FormTipsPanel } from './FormTipsPanel';
import { CustomRepInput } from './CustomRepInput';
import { RepControls } from './RepControls';

interface Props {
  exercise: Exercise;
  currentValue: number;
  /** Called with the delta (positive or negative) */
  onAdd: (delta: number) => void;
  /** Index for stagger animation */
  index?: number;
}

export function ExerciseCard({ exercise, currentValue, onAdd, index = 0 }: Props) {
  const { t } = useTranslation();
  const [tipsOpen, setTipsOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [confettiKey, setConfettiKey] = useState<number | null>(null);
  const prevValueRef = useRef(currentValue);

  const pct = clamp((currentValue / exercise.target) * 100, 0, 100);
  const done = currentValue >= exercise.target;
  const remaining = Math.max(exercise.target - currentValue, 0);

  // Detect "just completed" → trigger confetti
  useEffect(() => {
    const prev = prevValueRef.current;
    if (prev < exercise.target && currentValue >= exercise.target) {
      setConfettiKey(Date.now());
      vibrate([50, 30, 80]);
      const t = setTimeout(() => setConfettiKey(null), 1100);
      return () => clearTimeout(t);
    }
    prevValueRef.current = currentValue;
    return;
  }, [currentValue, exercise.target]);

  const handleAdd = useCallback(
    (delta: number) => {
      onAdd(delta);
    },
    [onAdd]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className="card p-4 relative"
      style={{
        borderColor: done ? exercise.color : 'var(--border)',
        boxShadow: done
          ? `0 0 0 1px ${exercise.color}55, 0 8px 24px ${exercise.color}1a`
          : 'var(--shadow)',
        transition: 'border-color 0.4s, box-shadow 0.4s, background 0.4s',
        background: done
          ? `linear-gradient(160deg, var(--card), ${exercise.color}0a)`
          : 'var(--card)'
      }}
    >
      {/* Confetti overlay on completion */}
      {confettiKey !== null && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <Confetti key={confettiKey} color={exercise.color} count={24} spread={120} />
        </div>
      )}

      {/* Header: emoji + name + done badge */}
      <div className="flex items-start gap-3 mb-3">
        <motion.span
          animate={done ? { rotate: [0, -15, 15, 0], scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 0.6 }}
          className="text-3xl leading-none shrink-0"
        >
          {exercise.emoji}
        </motion.span>
        <div className="flex-1 min-w-0">
          <div className="font-display text-xl tracking-wide leading-none">
            {getExerciseName(t, exercise.id)}
          </div>
          <div className="text-xs text-faint mt-1 truncate">{getExerciseMuscles(t, exercise.id)}</div>
        </div>
        <AnimatePresence>
          {done && (
            <motion.span
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', damping: 12 }}
              className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full shrink-0"
              style={{ background: exercise.color, color: '#000' }}
            >
              <Check size={11} strokeWidth={3} />
              {t('today.exercise.done')}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Big number + progress */}
      <div className="mb-3">
        <div className="flex items-baseline justify-between mb-1.5">
          <div>
            <motion.span
              key={currentValue}
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2 }}
              className="font-display text-4xl leading-none inline-block"
              style={{ color: done ? exercise.color : 'var(--text)' }}
            >
              {currentValue}
            </motion.span>
            <span className="text-faint text-sm ml-1">
              / {exercise.target} {getExerciseUnit(t, exercise)}
            </span>
          </div>
          <span
            className="font-display text-2xl leading-none"
            style={{ color: exercise.color }}
          >
            {Math.round(pct)}%
          </span>
        </div>

        {/* Progress bar */}
        <div
          className="h-2.5 rounded-full overflow-hidden"
          style={{ background: 'var(--dim)' }}
        >
          <motion.div
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            className="h-full rounded-full"
            style={{
              background: done
                ? `linear-gradient(90deg, ${exercise.color}, ${exercise.color}cc)`
                : exercise.color,
              boxShadow: done ? `0 0 12px ${exercise.color}88` : 'none'
            }}
          />
        </div>

        {!done && (
          <div className="flex justify-between text-[11px] mt-1.5">
            <span className="text-faint">
              {t('common.completed')}: <b style={{ color: exercise.color }}>{currentValue}</b>
            </span>
            <span className="text-faint">
              {t('common.remaining')}: <b style={{ color: 'var(--text-dim)' }}>{remaining}</b> {getExerciseUnit(t, exercise)}
            </span>
          </div>
        )}
      </div>

      {/* Controls */}
      <RepControls
        exercise={exercise}
        currentValue={currentValue}
        onAdd={handleAdd}
        onToggleTips={() => setTipsOpen((v) => !v)}
        onToggleCustom={() => setCustomOpen((v) => !v)}
        tipsOpen={tipsOpen}
        customOpen={customOpen}
      />

      {/* Form tips (collapsible) */}
      <FormTipsPanel exercise={exercise} open={tipsOpen} />

      {/* Custom input (collapsible) */}
      <CustomRepInput
        exercise={exercise}
        open={customOpen}
        onAdd={handleAdd}
        onClose={() => setCustomOpen(false)}
      />
    </motion.div>
  );
}
