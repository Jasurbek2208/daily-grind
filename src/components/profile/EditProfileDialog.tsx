import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { UserProfile } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (updates: Partial<UserProfile>) => Promise<void>;
}

const GOALS: { id: UserProfile['goal']; label: string; emoji: string }[] = [
  { id: 'general',     label: 'Umumiy salomatlik', emoji: '💚' },
  { id: 'strength',    label: 'Kuch va massa',     emoji: '💪' },
  { id: 'endurance',   label: 'Chidamlilik',       emoji: '🏃' },
  { id: 'weight_loss', label: 'Ozish',             emoji: '⚖️' }
];

export function EditProfileDialog({ open, onClose, profile, onSave }: Props) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [weight, setWeight] = useState(String(profile.weight));
  const [height, setHeight] = useState(String(profile.height));
  const [age, setAge] = useState(profile.age ? String(profile.age) : '');
  const [goal, setGoal] = useState<UserProfile['goal']>(profile.goal);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const w = parseFloat(weight);
      const h = parseFloat(height);
      const a = age ? parseInt(age) : undefined;

      if (!displayName.trim() || isNaN(w) || isNaN(h)) {
        setSaving(false);
        return;
      }

      await onSave({
        displayName: displayName.trim(),
        weight: Math.max(30, Math.min(300, w)),
        height: Math.max(100, Math.min(250, h)),
        age: a,
        goal
      });
      onClose();
    } finally {
      setSaving(false);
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
            className="fixed inset-x-0 bottom-0 z-[160] rounded-t-3xl pb-safe"
            style={{ background: 'var(--card)', borderTop: '1.5px solid var(--border)' }}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1.5 rounded-full" style={{ background: 'var(--border)' }} />
            </div>

            <form
              onSubmit={handleSubmit}
              className="max-w-md mx-auto px-5 pb-6 overflow-y-auto space-y-4"
              style={{ maxHeight: '85vh' }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="section-label">Profil</div>
                  <div className="font-display text-2xl mt-1">Tahrirlash</div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
                  style={{ background: 'var(--dim)' }}
                  aria-label="Yopish"
                >
                  <X size={18} />
                </button>
              </div>

              <Input
                label="Ism"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                maxLength={40}
              />

              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Vazn"
                  type="number"
                  inputMode="decimal"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  rightAddon="kg"
                  step="0.1"
                  required
                />
                <Input
                  label="Bo'y"
                  type="number"
                  inputMode="numeric"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  rightAddon="sm"
                  required
                />
                <Input
                  label="Yosh"
                  type="number"
                  inputMode="numeric"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  rightAddon="yosh"
                  min={10}
                  max={120}
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-faint mb-1.5 block">
                  Maqsad
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {GOALS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGoal(g.id)}
                      className="text-left rounded-xl p-3 active:scale-[0.97] transition-transform"
                      style={{
                        background: goal === g.id ? 'var(--primary-soft)' : 'var(--dim)',
                        border:
                          goal === g.id
                            ? '1.5px solid var(--primary)'
                            : '1.5px solid var(--border)'
                      }}
                    >
                      <div className="text-xl mb-0.5">{g.emoji}</div>
                      <div className="text-xs font-bold">{g.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" size="lg" fullWidth loading={saving}>
                Saqlash
              </Button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
