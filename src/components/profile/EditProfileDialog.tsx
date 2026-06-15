import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import {
  AVATAR_MAX_FILE_SIZE,
  compressImage,
  isImageFile
} from '@/lib/image';
import { useUIStore } from '@/store/uiStore';
import { useSheetDrag } from '@/hooks/useSheetDrag';
import type { UserProfile } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (updates: Partial<UserProfile>) => Promise<void>;
}

const GOAL_OPTIONS: { id: UserProfile['goal']; emoji: string }[] = [
  { id: 'general',     emoji: '💚' },
  { id: 'strength',    emoji: '💪' },
  { id: 'endurance',   emoji: '🏃' },
  { id: 'weight_loss', emoji: '⚖️' }
];

export function EditProfileDialog({ open, onClose, profile, onSave }: Props) {
  const { t } = useTranslation();
  const pushToast = useUIStore((s) => s.pushToast);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { dragProps, startDrag } = useSheetDrag(onClose);

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [weight, setWeight] = useState(String(profile.weight));
  const [height, setHeight] = useState(String(profile.height));
  const [age, setAge] = useState(profile.age ? String(profile.age) : '');
  const [goal, setGoal] = useState<UserProfile['goal']>(profile.goal);
  const [photoURL, setPhotoURL] = useState<string | null>(profile.photoURL);
  const [photoDirty, setPhotoDirty] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handlePickFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Reset the input so picking the same file twice still fires `change`
    e.target.value = '';
    if (!file) return;

    if (!isImageFile(file)) {
      pushToast({ message: t('profile.editDialog.avatar.errorType'), type: 'error' });
      return;
    }
    if (file.size > AVATAR_MAX_FILE_SIZE) {
      pushToast({ message: t('profile.editDialog.avatar.errorSize'), type: 'error' });
      return;
    }

    setCompressing(true);
    try {
      const dataUrl = await compressImage(file);
      setPhotoURL(dataUrl);
      setPhotoDirty(true);
    } catch {
      pushToast({ message: t('profile.editDialog.avatar.errorGeneric'), type: 'error' });
    } finally {
      setCompressing(false);
    }
  }

  function handleRemovePhoto() {
    setPhotoURL(null);
    setPhotoDirty(true);
  }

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

      const updates: Partial<UserProfile> = {
        displayName: displayName.trim(),
        weight: Math.max(30, Math.min(300, w)),
        height: Math.max(100, Math.min(250, h)),
        age: a,
        goal
      };
      if (photoDirty) updates.photoURL = photoURL;

      await onSave(updates);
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
              className="max-w-md mx-auto px-5 pb-6 overflow-y-auto space-y-4"
              style={{ maxHeight: '85vh' }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="section-label">{t('profile.title')}</div>
                  <div className="font-display text-2xl mt-1">{t('profile.editDialog.title')}</div>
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

              {/* Avatar picker */}
              <div className="flex flex-col items-center pt-1">
                <div className="relative">
                  <Avatar
                    src={photoURL}
                    name={displayName || profile.displayName}
                    size={96}
                  />
                  {compressing && (
                    <div
                      className="absolute inset-0 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(0,0,0,0.5)' }}
                    >
                      <Spinner />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={compressing || saving}
                    className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform shadow-lg disabled:opacity-50"
                    style={{
                      background: 'var(--primary)',
                      color: '#000',
                      border: '2px solid var(--card)'
                    }}
                    aria-label={t('profile.editDialog.avatar.change')}
                  >
                    <Camera size={16} />
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePickFile}
                />

                <div className="flex items-center gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={compressing || saving}
                    className="text-xs font-bold px-3 py-1.5 rounded-full active:scale-95 transition-transform disabled:opacity-50"
                    style={{
                      background: 'var(--primary-soft)',
                      color: 'var(--primary)',
                      border: '1.5px solid var(--primary)'
                    }}
                  >
                    {photoURL
                      ? t('profile.editDialog.avatar.change')
                      : t('profile.editDialog.avatar.upload')}
                  </button>
                  {photoURL && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={compressing || saving}
                      className="text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 active:scale-95 transition-transform disabled:opacity-50"
                      style={{
                        background: 'var(--dim)',
                        color: 'var(--text-dim)',
                        border: '1.5px solid var(--border)'
                      }}
                    >
                      <Trash2 size={12} />
                      {t('profile.editDialog.avatar.remove')}
                    </button>
                  )}
                </div>
                <div className="text-[10px] text-faint mt-2 text-center">
                  {t('profile.editDialog.avatar.hint')}
                </div>
              </div>

              <Input
                label={t('profile.editDialog.name')}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                maxLength={40}
              />

              <div className="grid grid-cols-3 gap-3">
                <Input
                  label={t('profile.bodyStats.weight')}
                  type="number"
                  inputMode="decimal"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  rightAddon={t('common.kg')}
                  step="0.1"
                  required
                />
                <Input
                  label={t('profile.bodyStats.height')}
                  type="number"
                  inputMode="numeric"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  rightAddon={t('common.cm')}
                  required
                />
                <Input
                  label={t('profile.bodyStats.age')}
                  type="number"
                  inputMode="numeric"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  rightAddon={t('onboarding.age').toLowerCase()}
                  min={10}
                  max={120}
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-faint mb-1.5 block">
                  {t('profile.editDialog.goal')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {GOAL_OPTIONS.map((g) => (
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
                      <div className="text-xs font-bold">{t(`onboarding.goals.${g.id}`)}</div>
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" size="lg" fullWidth loading={saving} disabled={compressing}>
                {t('common.save')}
              </Button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
