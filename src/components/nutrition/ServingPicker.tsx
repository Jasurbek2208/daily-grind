import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { getFoodName, getFoodServing } from '@/config/foods';
import { useSheetDrag } from '@/hooks/useSheetDrag';
import type { Food } from '@/types';

interface Props {
  food: Food | null;
  onClose: () => void;
  onConfirm: (food: Food, servings: number) => void;
}

const PRESETS = [0.5, 1, 1.5, 2, 3];
const MIN = 0.5;
const MAX = 20;

/** Round display macros to a sensible precision */
function r(n: number, places = 1): number {
  const m = Math.pow(10, places);
  return Math.round(n * m) / m;
}

/**
 * Bottom-sheet portion selector.
 * Lets the user pick how many servings of a food to log (e.g. 2 eggs, 1.5×100g rice)
 * with a live macro preview, instead of being locked to exactly one serving.
 */
export function ServingPicker({ food, onClose, onConfirm }: Props) {
  const { t } = useTranslation();
  const [servings, setServings] = useState(1);
  const { dragProps, startDrag } = useSheetDrag(onClose);

  // Reset to a single serving each time a new food is opened
  useEffect(() => {
    if (food) setServings(1);
  }, [food]);

  const step = (delta: number) =>
    setServings((s) => Math.min(MAX, Math.max(MIN, r(s + delta, 2))));

  const open = food !== null;

  return (
    <AnimatePresence>
      {open && food && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150]"
            style={{ background: 'rgba(0,0,0,0.55)' }}
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            {...dragProps}
            className="fixed inset-x-0 bottom-0 z-[160] rounded-t-3xl pb-safe"
            style={{ background: 'var(--card)', borderTop: '1.5px solid var(--border)' }}
          >
            <div
              className="flex justify-center pt-3 pb-2 cursor-grab"
              onPointerDown={startDrag}
              style={{ touchAction: 'none' }}
            >
              <div className="w-10 h-1.5 rounded-full" style={{ background: 'var(--border)' }} />
            </div>

            <div className="max-w-md mx-auto px-5 pb-6 space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-3xl leading-none shrink-0">{food.emoji ?? '🍽️'}</span>
                  <div className="min-w-0">
                    <div className="font-display text-xl truncate">{getFoodName(t, food.id)}</div>
                    <div className="text-xs text-faint mt-0.5">
                      {t('nutrition.serving.per', { serving: getFoodServing(t, food) })}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 shrink-0"
                  style={{ background: 'var(--dim)' }}
                  aria-label={t('common.close')}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Stepper */}
              <div>
                <div className="section-label mb-2 text-center">{t('nutrition.serving.amount')}</div>
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => step(servings <= 1 ? -0.5 : -1)}
                    className="w-12 h-12 rounded-2xl flex items-center justify-center active:scale-90 transition-transform"
                    style={{ background: 'var(--dim)', border: '1.5px solid var(--border)' }}
                    aria-label={t('common.delete')}
                  >
                    <Minus size={20} />
                  </button>
                  <div className="text-center min-w-[72px]">
                    <div className="font-display text-4xl leading-none text-primary">
                      {servings % 1 === 0 ? servings : servings.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-faint mt-1">
                      {t('nutrition.serving.servings')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => step(servings < 1 ? 0.5 : 1)}
                    className="w-12 h-12 rounded-2xl flex items-center justify-center active:scale-90 transition-transform"
                    style={{ background: 'var(--dim)', border: '1.5px solid var(--border)' }}
                    aria-label={t('common.add')}
                  >
                    <Plus size={20} />
                  </button>
                </div>

                {/* Presets */}
                <div className="flex justify-center gap-1.5 mt-4">
                  {PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setServings(p)}
                      className="px-3 py-1.5 rounded-full text-xs font-bold transition-all active:scale-95"
                      style={{
                        background: servings === p ? 'var(--primary)' : 'var(--dim)',
                        color: servings === p ? '#000' : 'var(--text-dim)',
                        border: servings === p ? 'none' : '1.5px solid var(--border)'
                      }}
                    >
                      {p % 1 === 0 ? p : p.toFixed(1)}×
                    </button>
                  ))}
                </div>
              </div>

              {/* Live macro preview */}
              <div className="grid grid-cols-4 gap-2">
                <MacroChip label={t('nutrition.macro.protein')} value={`${r(food.protein * servings)}${t('common.grams')}`} color="#8b5cf6" />
                <MacroChip label={t('common.kcal')} value={`${Math.round(food.kcal * servings)}`} color="#f59e0b" />
                <MacroChip label={t('nutrition.macro.carbs')} value={`${r(food.carbs * servings)}${t('common.grams')}`} color="#0ea5e9" />
                <MacroChip label={t('nutrition.macro.fat')} value={`${r(food.fat * servings)}${t('common.grams')}`} color="#84cc16" />
              </div>

              <Button
                size="lg"
                fullWidth
                onClick={() => {
                  onConfirm(food, servings);
                  onClose();
                }}
              >
                {t('nutrition.serving.confirm', {
                  protein: r(food.protein * servings),
                  unit: t('common.grams')
                })}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function MacroChip({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl p-2 text-center" style={{ background: 'var(--dim)' }}>
      <div className="font-display text-base leading-none" style={{ color }}>
        {value}
      </div>
      <div className="text-[9px] font-bold uppercase tracking-wide text-faint mt-1 truncate">
        {label}
      </div>
    </div>
  );
}
