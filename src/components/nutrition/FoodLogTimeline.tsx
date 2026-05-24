import { AnimatePresence, motion } from 'framer-motion';
import { Trash2, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import type { FoodEntry } from '@/types';
import { getFoodName } from '@/config/foods';

interface Props {
  entries: FoodEntry[] | undefined;
  onRemove: (entry: FoodEntry) => Promise<void>;
}

export function FoodLogTimeline({ entries, onRemove }: Props) {
  const { t } = useTranslation();
  const sorted = entries ? [...entries].sort((a, b) => b.timestamp - a.timestamp) : [];

  return (
    <div className="card p-4">
      <div className="flex items-baseline justify-between mb-3">
        <div className="section-label">{t('nutrition.log.title')}</div>
        <span className="text-xs text-faint">
          {t('nutrition.log.entries', { count: sorted.length })}
        </span>
      </div>

      {sorted.length === 0 ? (
        <div
          className="py-8 text-center rounded-xl"
          style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
        >
          <div className="text-3xl mb-2">🍽️</div>
          <div className="text-sm">{t('nutrition.log.empty')}</div>
          <div className="text-xs mt-1">{t('nutrition.log.emptyHint')}</div>
        </div>
      ) : (
        <AnimatePresence initial={false}>
          <div className="space-y-2">
            {sorted.map((entry) => {
              const displayName = entry.foodId ? getFoodName(t, entry.foodId) : entry.name;
              return (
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
                      <span className="text-sm font-semibold truncate">{displayName}</span>
                      <span
                        className="font-display text-base shrink-0"
                        style={{ color: '#8b5cf6' }}
                      >
                        {Math.round(entry.protein)}{t('common.grams')}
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
                          <span>{entry.kcal} {t('common.kcal')}</span>
                        </>
                      )}
                      {(entry.carbs > 0 || entry.fat > 0) && (
                        <>
                          <span>·</span>
                          <span>C {entry.carbs}{t('common.grams')} · F {entry.fat}{t('common.grams')}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => onRemove(entry)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center active:scale-90 transition-transform shrink-0"
                    style={{ background: 'var(--card-elev)', color: 'var(--text-faint)' }}
                    aria-label={t('common.delete')}
                  >
                    <Trash2 size={14} />
                  </button>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
