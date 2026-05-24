import { useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { Exercise } from '@/types';
import { getExerciseUnit } from '@/config/exercises';

interface Props {
  exercise: Exercise;
  open: boolean;
  onAdd: (delta: number) => void;
  onClose: () => void;
}

export function CustomRepInput({ exercise, open, onAdd, onClose }: Props) {
  const { t } = useTranslation();
  const [value, setValue] = useState('');

  function submit(sign: 1 | -1) {
    const n = parseInt(value);
    if (!n || n <= 0) return;
    onAdd(n * sign);
    setValue('');
    onClose();
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') submit(1);
    if (e.key === 'Escape') {
      setValue('');
      onClose();
    }
  }

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0, marginTop: 0 }}
          animate={{ height: 'auto', opacity: 1, marginTop: 10 }}
          exit={{ height: 0, opacity: 0, marginTop: 0 }}
          transition={{ duration: 0.18 }}
          className="overflow-hidden"
        >
          <div className="flex gap-2">
            <input
              autoFocus
              type="number"
              inputMode="numeric"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKey}
              placeholder={`${getExerciseUnit(t, exercise)}?`}
              className="input-base flex-1 h-11 text-sm"
              style={{ borderColor: `${exercise.color}66` }}
            />
            <button
              onClick={() => submit(-1)}
              disabled={!value}
              className="px-3 h-11 rounded-xl font-bold text-sm disabled:opacity-30 active:scale-90 transition-transform"
              style={{
                background: 'var(--dim)',
                border: '1.5px solid var(--border)',
                color: 'var(--text-dim)'
              }}
              aria-label={t('common.delete')}
            >
              −
            </button>
            <button
              onClick={() => submit(1)}
              disabled={!value}
              className="px-5 h-11 rounded-xl font-bold text-sm disabled:opacity-30 active:scale-90 transition-transform"
              style={{ background: exercise.color, color: '#000' }}
            >
              + {t('common.add')}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
