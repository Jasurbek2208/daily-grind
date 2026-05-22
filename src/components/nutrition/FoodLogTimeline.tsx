import { AnimatePresence, motion } from 'framer-motion';
import { Trash2, Clock } from 'lucide-react';
import { format } from 'date-fns';
import type { FoodEntry } from '@/types';

interface Props {
  entries: FoodEntry[] | undefined;
  onRemove: (entry: FoodEntry) => Promise<void>;
}

export function FoodLogTimeline({ entries, onRemove }: Props) {
  const sorted = entries ? [...entries].sort((a, b) => b.timestamp - a.timestamp) : [];

  return (
    <div className="card p-4">
      <div className="flex items-baseline justify-between mb-3">
        <div className="section-label">Bugungi jurnal</div>
        <span className="text-xs text-faint">
          {sorted.length} ta ovqat
        </span>
      </div>

      {sorted.length === 0 ? (
        <div
          className="py-8 text-center rounded-xl"
          style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
        >
          <div className="text-3xl mb-2">🍽️</div>
          <div className="text-sm">Hali ovqat qo'shilmagan</div>
          <div className="text-xs mt-1">Quyidagi pickerdan tanlang</div>
        </div>
      ) : (
        <AnimatePresence initial={false}>
          <div className="space-y-2">
            {sorted.map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: -6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{ background: 'var(--dim)' }}
              >
                <span className="text-xl shrink-0 leading-none">{entry.emoji ?? '🍽️'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold truncate">{entry.name}</span>
                    <span
                      className="font-display text-base shrink-0"
                      style={{ color: '#8b5cf6' }}
                    >
                      {Math.round(entry.protein)}g
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-2 text-[10px] mt-0.5"
                    style={{ color: 'var(--text-faint)' }}
                  >
                    <span className="flex items-center gap-0.5">
                      <Clock size={9} /> {format(entry.timestamp, 'HH:mm')}
                    </span>
                    {entry.kcal > 0 && (
                      <>
                        <span>·</span>
                        <span>{entry.kcal} kcal</span>
                      </>
                    )}
                    {(entry.carbs > 0 || entry.fat > 0) && (
                      <>
                        <span>·</span>
                        <span>C {entry.carbs}g · F {entry.fat}g</span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => onRemove(entry)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center active:scale-90 transition-transform shrink-0"
                  style={{ background: 'var(--card-elev)', color: 'var(--text-faint)' }}
                  aria-label="O'chirish"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
