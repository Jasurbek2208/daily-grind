import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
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
import type { Food } from '@/types';

export function Nutrition() {
  const { today, stats } = useLayoutContext();
  const profile = useUserStore((s) => s.profile)!;
  const pushToast = useUIStore((s) => s.pushToast);

  const [customOpen, setCustomOpen] = useState(false);

  const targets = calculateMacroTargets(profile);

  async function handlePick(food: Food, servings: number) {
    try {
      await today.addFood(food, servings);
      pushToast({
        message: `${food.name} qo'shildi`,
        type: 'success',
        emoji: food.emoji
      });
    } catch (err) {
      pushToast({ message: 'Xato', type: 'error' });
      console.error(err);
    }
  }

  async function handleReset() {
    if (!today.log?.foodEntries?.length) return;
    if (!confirm("Bugungi barcha ovqat yozuvlarini o'chirishni tasdiqlaysizmi?")) return;
    try {
      await today.resetFood();
      pushToast({ message: "Reset qilindi", type: 'info', emoji: '↺' });
    } catch (err) {
      pushToast({ message: 'Xato', type: 'error' });
    }
  }

  return (
    <>
      <ScreenContainer
        title="Ovqat"
        subtitle="Kunlik makro va protein iste'moli"
        action={
          today.log?.foodEntries && today.log.foodEntries.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              leftIcon={<RotateCcw size={14} />}
            >
              Reset
            </Button>
          ) : undefined
        }
      >
        <MacroOverview macros={today.macros} targets={targets} />

        <div className="card p-4">
          <div className="section-label mb-1">📊 7 kunlik protein</div>
          <div className="text-xs text-faint mb-3">
            Maqsad: <b style={{ color: '#8b5cf6' }}>{targets.protein}g/kun</b>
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
            pushToast({
              message: `${entry.name} o'chirildi`,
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
          <div className="section-label mb-3">⚡ Tezkor qo'shish</div>
          <div className="grid grid-cols-4 gap-2">
            {[10, 20, 30, 50].map((g) => (
              <Button
                key={g}
                variant="secondary"
                size="sm"
                onClick={() =>
                  today.addQuickProtein(g).then(() =>
                    pushToast({ message: `+${g}g protein`, type: 'success', emoji: '⚡' })
                  )
                }
              >
                +{g}g
              </Button>
            ))}
          </div>
          <div className="text-[10px] text-faint mt-2 text-center">
            Ovqat nomi noma'lum bo'lsa, protein gramini to'g'ridan-to'g'ri qo'shing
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
            💡 Maslahat
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-dim)' }}>
            <b style={{ color: 'var(--text)' }}>Protein</b>: {profile.weight}kg × {profile.settings.proteinMultiplier} = <b style={{ color: '#8b5cf6' }}>{targets.protein}g/kun</b>.
            Maqsadingiz "{profile.goal}" bo'lgani uchun TDEE ≈ <b>{targets.kcal} kcal/kun</b>.
            Sozlamalardan multiplikatorni o'zgartirishingiz mumkin.
          </p>
        </div>
      </ScreenContainer>

      <CustomFoodDialog
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        onAdd={async (input) => {
          await today.addCustomFood(input);
          pushToast({
            message: `${input.name} qo'shildi`,
            type: 'success',
            emoji: input.emoji
          });
        }}
      />
    </>
  );
}
