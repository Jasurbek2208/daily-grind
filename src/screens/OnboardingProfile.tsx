import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { User as FirebaseUser } from 'firebase/auth';
import type { FitnessGoal } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useUserStore } from '@/store/userStore';
import { useUIStore } from '@/store/uiStore';
import { cn } from '@/lib/utils';
import { getPendingReferralCode } from '@/lib/referrals';

interface Props {
  user: FirebaseUser;
}

interface GoalOption {
  id: FitnessGoal;
  emoji: string;
}

const GOAL_OPTIONS: GoalOption[] = [
  { id: 'general',     emoji: '🌱' },
  { id: 'strength',    emoji: '💪' },
  { id: 'endurance',   emoji: '🏃' },
  { id: 'weight_loss', emoji: '🔥' }
];

export function OnboardingProfile({ user }: Props) {
  const { t } = useTranslation();
  const create = useUserStore((s) => s.create);
  const pushToast = useUIStore((s) => s.pushToast);

  const [name, setName] = useState(user.displayName || '');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [age, setAge] = useState('');
  const [goal, setGoal] = useState<FitnessGoal>('general');
  const [refCode, setRefCode] = useState(() => getPendingReferralCode() ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validate(): string | null {
    if (!name.trim()) return t('onboarding.errors.nameRequired');
    const w = parseFloat(weight);
    if (!w || w < 30 || w > 300) return t('onboarding.errors.weightRange');
    const h = parseFloat(height);
    if (!h || h < 100 || h > 250) return t('onboarding.errors.heightRange');
    if (!age) return t('onboarding.errors.ageRequired');
    const a = parseInt(age);
    if (a < 10 || a > 100) return t('onboarding.errors.ageRange');
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError(null);
    setSubmitting(true);

    // If user typed a referral code manually, stash it in localStorage so
    // createUserProfile can pick it up (same slot as the URL-captured code).
    const trimmedCode = refCode.trim().toUpperCase();
    if (trimmedCode) {
      localStorage.setItem('dg_pending_referral', trimmedCode);
    }

    try {
      const result = await create(user.uid, {
        displayName: name.trim(),
        email: user.email,
        photoURL: user.photoURL,
        weight: parseFloat(weight),
        height: parseFloat(height),
        age: parseInt(age),
        goal
      });
      pushToast({ message: t('common.welcome'), type: 'celebrate', emoji: '🎉' });
      if (trimmedCode) {
        if (result.referralApplied) {
          pushToast({ message: t('referrals.code.applied'), type: 'success' });
        } else {
          pushToast({ message: t('referrals.code.notApplied'), type: 'error' });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.saveError'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-app overflow-y-auto">
      <div className="max-w-md mx-auto px-5 py-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 text-center"
        >
          <div className="font-display text-4xl tracking-wider leading-none mb-2">
            {t('common.hello')} <span className="text-primary">{user.displayName?.split(' ')[0] || t('common.friend')}!</span>
          </div>
          <p className="text-dim text-sm">
            {t('onboarding.intro')}
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="card p-5 flex flex-col gap-4">
          <Input
            label={t('onboarding.name')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('onboarding.namePlaceholder')}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label={t('onboarding.weight')}
              type="number"
              inputMode="decimal"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder={t('onboarding.weightPlaceholder')}
              rightAddon={t('common.kg')}
              required
            />
            <Input
              label={t('onboarding.height')}
              type="number"
              inputMode="numeric"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder={t('onboarding.heightPlaceholder')}
              rightAddon={t('common.cm')}
              required
            />
          </div>

          <Input
            label={t('onboarding.age')}
            type="number"
            inputMode="numeric"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder={t('onboarding.agePlaceholder')}
            required
          />

          <div>
            <label className="text-sm font-medium text-dim mb-2 block">{t('onboarding.goalLabel')}</label>
            <div className="grid grid-cols-1 gap-2">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={cn('flex items-center gap-3 p-3 rounded-xl text-left active:scale-[0.98] transition-transform')}
                  style={{
                    background: goal === g.id ? 'var(--primary-soft)' : 'var(--dim)',
                    border: `1.5px solid ${goal === g.id ? 'var(--primary)' : 'var(--border)'}`
                  }}
                >
                  <span className="text-2xl">{g.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{t(`onboarding.goals.${g.id}`)}</div>
                    <div className="text-xs text-faint">{t(`onboarding.goals.${g.id}Desc`)}</div>
                  </div>
                  {goal === g.id && <span className="text-primary text-lg">✓</span>}
                </button>
              ))}
            </div>
          </div>

          <Input
            label={t('onboarding.referralCode')}
            value={refCode}
            onChange={(e) => setRefCode(e.target.value)}
            placeholder={t('onboarding.referralCodePlaceholder')}
          />

          {error && (
            <div className="text-sm px-3 py-2 rounded-lg" style={{ background: '#ef444422', color: '#ef4444' }}>
              {error}
            </div>
          )}

          <Button type="submit" size="lg" fullWidth loading={submitting}>
            {t('onboarding.startEmoji')}
          </Button>
        </form>
      </div>
    </div>
  );
}
