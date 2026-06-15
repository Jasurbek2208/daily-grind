import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useSheetDrag } from '@/hooks/useSheetDrag';

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (input: {
    name: string;
    protein: number;
    carbs?: number;
    fat?: number;
    kcal?: number;
    emoji?: string;
  }) => Promise<void>;
}

const EMOJIS = ['🍽️', '🍔', '🍕', '🍝', '🥗', '🌯', '🍲', '🍛', '🥙', '🍣', '🍪', '🍫'];

export function CustomFoodDialog({ open, onClose, onAdd }: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [kcal, setKcal] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]!);
  const [submitting, setSubmitting] = useState(false);
  const { dragProps, startDrag } = useSheetDrag(onClose);

  function reset() {
    setName('');
    setProtein('');
    setCarbs('');
    setFat('');
    setKcal('');
    setEmoji(EMOJIS[0]!);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !protein) return;
    setSubmitting(true);
    try {
      await onAdd({
        name: name.trim(),
        protein: parseFloat(protein),
        carbs: carbs ? parseFloat(carbs) : 0,
        fat: fat ? parseFloat(fat) : 0,
        kcal: kcal ? parseInt(kcal) : undefined,
        emoji
      });
      reset();
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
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

            <form
              onSubmit={handleSubmit}
              className="max-w-md mx-auto px-5 pb-6 space-y-4 overflow-y-auto"
              style={{ maxHeight: '85vh' }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="section-label">{t('nutrition.custom.title')}</div>
                  <div className="font-display text-2xl mt-1">{t('nutrition.custom.subtitle')}</div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
                  style={{ background: 'var(--dim)' }}
                  aria-label={t('common.close')}
                >
                  <X size={18} />
                </button>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-faint mb-1.5 block">
                  Emoji
                </label>
                <div className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
                  {EMOJIS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setEmoji(e)}
                      className="shrink-0 w-10 h-10 rounded-xl text-lg flex items-center justify-center active:scale-95 transition-transform"
                      style={{
                        background: emoji === e ? 'var(--primary)' : 'var(--dim)',
                        border: emoji === e ? 'none' : '1.5px solid var(--border)'
                      }}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label={t('nutrition.custom.name')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('nutrition.custom.namePlaceholder')}
                required
                autoFocus
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label={t('nutrition.custom.protein')}
                  type="number"
                  inputMode="decimal"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  placeholder="15"
                  rightAddon={t('common.grams')}
                  required
                  step="0.5"
                />
                <Input
                  label={t('nutrition.custom.calories')}
                  type="number"
                  inputMode="numeric"
                  value={kcal}
                  onChange={(e) => setKcal(e.target.value)}
                  placeholder="auto"
                  rightAddon={t('common.kcal')}
                  hint={t('nutrition.custom.caloriesHint')}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label={t('nutrition.custom.carbs')}
                  type="number"
                  inputMode="decimal"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  placeholder="0"
                  rightAddon={t('common.grams')}
                  step="0.5"
                />
                <Input
                  label={t('nutrition.custom.fat')}
                  type="number"
                  inputMode="decimal"
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  placeholder="0"
                  rightAddon={t('common.grams')}
                  step="0.5"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                fullWidth
                loading={submitting}
                disabled={!name || !protein}
              >
                {t('nutrition.custom.add')}
              </Button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
