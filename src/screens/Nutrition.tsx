import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLayoutContext } from '@/components/layout/AppLayout';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { useUserStore } from '@/store/userStore';
import { useUIStore } from '@/store/uiStore';
import { Button } from '@/components/ui/Button';
import { MacroOverview } from '@/components/nutrition/MacroOverview';
import { FoodPicker } from '@/components/nutrition/FoodPicker';
import { FoodLogTimeline } from '@/components/nutrition/FoodLogTimeline';
import { CustomFoodDialog } from '@/components/nutrition/CustomFoodDialog';
import { ProteinTrendChart } from '@/components/charts/ProteinTrendChart';
import { calculateMacroTargets } from '@/lib/macros';
import { getFoodName } from '@/config/foods';
import type { Food } from '@/types';

export function Nutrition() {
  const { t } = useTranslation();
  const { today, stats } = useLayoutContext();
  const profile = useUserStore((s) => s.profile)!;
  const pushToast = useUIStore((s) => s.pushToast);

  const [customOpen, setCustomOpen] = useState(false);

  const targets = calculateMacroTargets(profile);

  async function handlePick(food: Food, servings: number) {
    try {
      await today.addFood(food, servings);
      const displayName = food.id ? getFoodName(t, food.id) : food.name;
      pushToast({
        message: t('toast.food_added', { name: displayName }),
        type: 'success',
        emoji: food.emoji
      });
    } catch (err) {
      pushToast({ message: t('common.error'), type: 'error' });
      console.error(err);
    }
  }

  async function handleReset() {
    if (!today.log?.foodEntries?.length) return;
    if (!confirm(t('nutrition.reset_confirm'))) return;
    try {
      await today.resetFood();
      pushToast({ message: t('toast.food_reset'), type: 'info', emoji: '↺' });
    } catch (err) {
      pushToast({ message: t('common.error'), type: 'error' });
    }
  }

  return (
    <>
      <ScreenContainer
        title={t('nutrition.title')}
        subtitle={t('nutrition.subtitle')}
        action={
          today.log?.foodEntries && today.log.foodEntries.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              leftIcon={<RotateCcw size={14} />}
            >
              {t('nutrition.reset')}
            </Button>
          ) : undefined
        }
      >
        <MacroOverview macros={today.macros} targets={targets} />

        <div className="card p-4">
          <div className="section-label mb-1">📊 {t('nutrition.trend.title')}</div>
          <div className="text-xs text-faint mb-3">
            {t('nutrition.trend.target', { value: targets.protein })}
          </div>
          <ProteinTrendChart
            logs={stats.logs}
            targetProtein={targets.protein}
          />
        </div>

        <FoodLogTimeline
          entries={today.log?.foodEntries}
          onRemove={async (entry) => {
            await today.removeFoodEntry(entry);
            const displayName = entry.foodId ? getFoodName(t, entry.foodId) : entry.name;
            pushToast({
              message: t('toast.food_removed', { name: displayName }),
              type: 'info',
              emoji: '🗑️'
            });
          }}
        />

        <FoodPicker
          onPick={handlePick}
          onAddCustom={() => setCustomOpen(true)}
        />

        {/* Quick add buttons (legacy quick protein) */}
        <div className="card p-4">
          <div className="section-label mb-3">⚡ {t('nutrition.quickAdd.title')}</div>
          <div className="grid grid-cols-4 gap-2">
            {[10, 20, 30, 50].map((g) => (
              <Button
                key={g}
                variant="secondary"
                size="sm"
                onClick={() =>
                  today.addQuickProtein(g, t('nutrition.quickAdd.entryLabel'), '⚡').then(() =>
                    pushToast({ message: `+${g}g ${t('nutrition.macro.protein').toLowerCase()}`, type: 'success', emoji: '⚡' })
                  )
                }
              >
                +{g}g
              </Button>
            ))}
          </div>
          <div className="text-[10px] text-faint mt-2 text-center">
            {t('nutrition.quickAdd.hint')}
          </div>
        </div>

        {/* Info */}
        <div
          className="card p-4"
          style={{
            background: 'linear-gradient(135deg, var(--card), rgba(139, 92, 246, 0.06))',
            borderColor: '#8b5cf644'
          }}
        >
          <div className="text-sm font-bold mb-2" style={{ color: '#8b5cf6' }}>
            💡 {t('nutrition.infoCard.title')}
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-dim)' }}>
            <b style={{ color: 'var(--text)' }}>{t('nutrition.macro.protein')}</b>:{' '}
            {t('nutrition.infoCard.formula', {
              weight: profile.weight,
              multiplier: profile.settings.proteinMultiplier,
              target: targets.protein
            })}
            <br />
            {t('nutrition.infoCard.tdee', {
              kcal: targets.kcal,
              goal: t(`onboarding.goals.${profile.goal}`)
            })}
            <br />
            {t('nutrition.infoCard.change')}
          </p>
        </div>
      </ScreenContainer>

      <CustomFoodDialog
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        onAdd={async (input) => {
          await today.addCustomFood(input);
          pushToast({
            message: t('toast.food_added', { name: input.name }),
            type: 'success',
            emoji: input.emoji
          });
        }}
      />
    </>
  );
}
