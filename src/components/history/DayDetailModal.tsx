import { AnimatePresence, motion } from 'framer-motion';
import { X, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { EXERCISES, getExerciseName } from '@/config/exercises';
import { getFoodName } from '@/config/foods';
import { fromDateKey, fullDay, getDateFnsLocale } from '@/lib/dates';
import { isDayCompleted, totalRepsForDay } from '@/lib/stats';
import { sumMacros } from '@/lib/macros';
import type { DayLog } from '@/types';
import { Button } from '@/components/ui/Button';
import { deleteDay } from '@/lib/workout';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { useSheetDrag } from '@/hooks/useSheetDrag';

interface Props {
  open: boolean;
  date: string | null;
  log: DayLog | undefined;
  onClose: () => void;
}

export function DayDetailModal({ open, date, log, onClose }: Props) {
  const { t } = useTranslation();
  const uid = useAuthStore((s) => s.user?.uid ?? null);
  const pushToast = useUIStore((s) => s.pushToast);
  const { dragProps, startDrag } = useSheetDrag(onClose);

  if (!date) return null;

  const dateObj = fromDateKey(date);
  const dayName = fullDay(dateObj);
  const totalReps = totalRepsForDay(log);
  const completed = isDayCompleted(log);
  const foodEntries = log?.foodEntries ?? [];
  const macros = sumMacros(foodEntries);

  async function handleDelete() {
    if (!uid || !date) return;
    if (!confirm(t('nutrition.reset_confirm'))) return;
    try {
      await deleteDay(uid, date);
      pushToast({ message: t('toast.day_deleted'), type: 'info', emoji: '🗑️' });
      onClose();
    } catch (err) {
      pushToast({ message: t('common.error'), type: 'error' });
      console.error(err);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[150]"
            style={{ background: 'rgba(0, 0, 0, 0.5)' }}
            onClick={onClose}
          />

          {/* Bottom sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            {...dragProps}
            className="fixed inset-x-0 bottom-0 z-[160] rounded-t-3xl pb-safe"
            style={{
              background: 'var(--card)',
              borderTop: '1.5px solid var(--border)',
              maxHeight: '80vh'
            }}
          >
            {/* Drag handle */}
            <div
              className="flex justify-center pt-3 pb-2 cursor-grab"
              onPointerDown={startDrag}
              style={{ touchAction: 'none' }}
            >
              <div
                className="w-10 h-1.5 rounded-full"
                style={{ background: 'var(--border)' }}
              />
            </div>

            <div className="max-w-md mx-auto px-5 pb-6 overflow-y-auto" style={{ maxHeight: 'calc(80vh - 30px)' }}>
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-xs font-bold tracking-widest uppercase" style={{ color: 'var(--text-faint)' }}>
                    {dayName}
                  </div>
                  <div className="font-display text-3xl tracking-wider leading-none mt-1">
                    {format(dateObj, 'd MMMM', { locale: getDateFnsLocale() })}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                  style={{ background: 'var(--dim)' }}
                  aria-label={t('common.close')}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Summary */}
              <div
                className="rounded-2xl p-4 mb-4 flex items-center justify-between"
                style={{
                  background: completed
                    ? 'linear-gradient(135deg, var(--card-elev), rgba(0, 229, 160, 0.1))'
                    : 'var(--dim)',
                  border: completed ? '1.5px solid var(--primary)' : 'none'
                }}
              >
                <div>
                  <div className="text-xs text-faint">{t('common.total')}</div>
                  <div
                    className="font-display text-4xl leading-none mt-1"
                    style={{ color: completed ? 'var(--primary)' : 'var(--text)' }}
                  >
                    {totalReps}
                  </div>
                  <div className="text-xs text-faint">{t('common.reps')}</div>
                </div>
                {completed && (
                  <div className="text-right">
                    <div className="text-3xl mb-1">🏆</div>
                    <div className="text-xs font-bold text-primary">{t('history.dayDetail.completed')}</div>
                  </div>
                )}
              </div>

              {/* Per-exercise breakdown */}
              {log && Object.keys(log.exercises || {}).length > 0 ? (
                <div className="space-y-2 mb-5">
                  {EXERCISES.map((ex) => {
                    const v = log.exercises?.[ex.id] ?? 0;
                    if (v === 0) return null;
                    const pct = Math.min((v / ex.target) * 100, 100);
                    const met = v >= ex.target;
                    return (
                      <div
                        key={ex.id}
                        className="flex items-center gap-3 p-3 rounded-xl"
                        style={{ background: 'var(--dim)' }}
                      >
                        <span className="text-xl shrink-0">{ex.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline">
                            <span className="text-sm font-semibold">{getExerciseName(t, ex.id)}</span>
                            <span
                              className="font-display text-lg leading-none"
                              style={{ color: met ? ex.color : 'var(--text)' }}
                            >
                              {v}
                              <span className="text-faint text-xs">/{ex.target}</span>
                            </span>
                          </div>
                          <div
                            className="h-1.5 rounded-full overflow-hidden mt-1.5"
                            style={{ background: 'var(--card-elev)' }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, background: ex.color }}
                            />
                          </div>
                        </div>
                        {met && (
                          <span className="text-xs shrink-0" style={{ color: ex.color }}>
                            ✓
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="text-center py-6 rounded-2xl mb-5"
                  style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
                >
                  <div className="text-3xl mb-2">😴</div>
                  <div className="text-sm">{t('history.dayDetail.noActivity')}</div>
                </div>
              )}

              {/* Nutrition for the day */}
              {foodEntries.length > 0 && (
                <div className="mb-5">
                  <div className="section-label mb-2">🍽️ {t('history.dayDetail.nutrition')}</div>
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    <DayMacro label={t('nutrition.macro.protein')} value={`${Math.round(macros.protein)}${t('common.grams')}`} color="#8b5cf6" />
                    <DayMacro label={t('common.kcal')} value={`${Math.round(macros.kcal)}`} color="#f59e0b" />
                    <DayMacro label={t('nutrition.macro.carbs')} value={`${Math.round(macros.carbs)}${t('common.grams')}`} color="#0ea5e9" />
                    <DayMacro label={t('nutrition.macro.fat')} value={`${Math.round(macros.fat)}${t('common.grams')}`} color="#84cc16" />
                  </div>
                  <div className="space-y-1.5">
                    {foodEntries
                      .slice()
                      .sort((a, b) => b.timestamp - a.timestamp)
                      .map((e) => (
                        <div
                          key={e.id}
                          className="flex items-center gap-2 p-2 rounded-lg text-sm"
                          style={{ background: 'var(--dim)' }}
                        >
                          <span className="text-base shrink-0">{e.emoji ?? '🍽️'}</span>
                          <span className="flex-1 min-w-0 truncate">
                            {e.foodId ? getFoodName(t, e.foodId) : e.name}
                            {e.servings !== 1 && <span className="text-faint"> ×{e.servings}</span>}
                          </span>
                          <span className="font-display shrink-0" style={{ color: '#8b5cf6' }}>
                            {Math.round(e.protein)}{t('common.grams')}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Note (if any) */}
              {log?.notes && (
                <div
                  className="rounded-xl p-3 mb-5 text-sm"
                  style={{ background: 'var(--dim)', color: 'var(--text-dim)' }}
                >
                  📝 {log.notes}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <Button variant="secondary" fullWidth onClick={onClose}>
                  {t('common.close')}
                </Button>
                {log && Object.keys(log.exercises || {}).length > 0 && (
                  <Button
                    variant="ghost"
                    onClick={handleDelete}
                    leftIcon={<Trash2 size={16} />}
                  >
                    {t('common.delete')}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function DayMacro({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-lg p-2 text-center" style={{ background: 'var(--dim)' }}>
      <div className="font-display text-base leading-none" style={{ color }}>
        {value}
      </div>
      <div className="text-[9px] font-bold uppercase tracking-wide text-faint mt-1 truncate">
        {label}
      </div>
    </div>
  );
}
