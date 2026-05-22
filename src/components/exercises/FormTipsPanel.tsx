import { AnimatePresence, motion } from 'framer-motion';
import type { Exercise } from '@/types';

interface Props {
  exercise: Exercise;
  open: boolean;
}

export function FormTipsPanel({ exercise, open }: Props) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0, marginTop: 0 }}
          animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
          exit={{ height: 0, opacity: 0, marginTop: 0 }}
          transition={{ duration: 0.22 }}
          className="overflow-hidden"
        >
          <div
            className="rounded-xl p-3.5"
            style={{
              background: 'var(--dim)',
              borderLeft: `3px solid ${exercise.color}`
            }}
          >
            <div
              className="text-xs font-bold mb-2 flex items-center gap-1.5"
              style={{ color: exercise.color }}
            >
              <span>📐</span> To'g'ri texnika
            </div>
            <ul className="space-y-1.5">
              {exercise.formTips.map((tip, i) => (
                <li
                  key={i}
                  className="text-xs leading-relaxed flex gap-2"
                  style={{ color: 'var(--text-dim)' }}
                >
                  <span
                    className="font-bold shrink-0"
                    style={{ color: exercise.color }}
                  >
                    •
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
