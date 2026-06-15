import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Swords, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ChallengeMetric, UserProfile } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import {
  CHALLENGE_DURATIONS,
  CHALLENGE_METRICS,
  CHALLENGE_TARGETS,
  createChallenge
} from '@/lib/challenges';
import { useUIStore } from '@/store/uiStore';
import { useSheetDrag } from '@/hooks/useSheetDrag';

interface Props {
  open: boolean;
  myProfile: UserProfile;
  opponent: UserProfile;
  onClose: () => void;
}

export function CreateChallengeDialog({ open, myProfile, opponent, onClose }: Props) {
  const { t } = useTranslation();
  const pushToast = useUIStore((s) => s.pushToast);
  const { dragProps, startDrag } = useSheetDrag(onClose);
  const [metric, setMetric] = useState<ChallengeMetric>('totalReps');
  const [target, setTarget] = useState<number>(CHALLENGE_TARGETS[1]);
  const [duration, setDuration] = useState<number>(CHALLENGE_DURATIONS[1]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  function reset() {
    setMetric('totalReps');
    setTarget(CHALLENGE_TARGETS[1]);
    setDuration(CHALLENGE_DURATIONS[1]);
    setSending(false);
    setSent(false);
  }

  async function handleSend() {
    setSending(true);
    try {
      await createChallenge({
        from: myProfile,
        to: opponent,
        metric,
        target,
        durationDays: duration
      });
      setSent(true);
      pushToast({
        message: t('challenges.sentToast', { name: opponent.displayName }),
        type: 'celebrate',
        emoji: '⚔️'
      });
      setTimeout(() => {
        reset();
        onClose();
      }, 1100);
    } catch (err) {
      pushToast({
        message: err instanceof Error ? err.message : t('common.error'),
        type: 'error'
      });
      setSending(false);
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
            className="fixed inset-0 z-[180]"
            style={{ background: 'rgba(0,0,0,0.6)' }}
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            {...dragProps}
            className="fixed inset-x-0 bottom-0 z-[190] rounded-t-3xl pb-safe max-h-[90vh] overflow-y-auto"
            style={{ background: 'var(--card)', borderTop: '1.5px solid var(--border)' }}
          >
            <div
              className="flex justify-center pt-3 pb-2 sticky top-0 z-10 cursor-grab"
              onPointerDown={startDrag}
              style={{ background: 'var(--card)', touchAction: 'none' }}
            >
              <div className="w-10 h-1.5 rounded-full" style={{ background: 'var(--border)' }} />
            </div>

            <div className="max-w-md mx-auto px-5 pb-6">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="section-label">{t('challenges.dialog.label')}</div>
                  <div className="font-display text-2xl mt-1 flex items-center gap-2">
                    <Swords size={22} className="text-primary" />
                    {t('challenges.dialog.title')}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
                  style={{ background: 'var(--dim)' }}
                  aria-label={t('common.close')}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Opponent badge */}
              <div
                className="flex items-center gap-3 p-3 rounded-xl mb-4"
                style={{ background: 'var(--dim)' }}
              >
                <Avatar src={opponent.photoURL} name={opponent.displayName} size={42} />
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] text-faint">{t('challenges.dialog.versus')}</div>
                  <div className="font-bold truncate">{opponent.displayName}</div>
                </div>
              </div>

              {/* Metric */}
              <div className="mb-4">
                <div className="section-label mb-2">{t('challenges.dialog.metricLabel')}</div>
                <div className="grid grid-cols-3 gap-2">
                  {CHALLENGE_METRICS.map((m) => {
                    const active = metric === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setMetric(m.id)}
                        className="flex flex-col items-center gap-1 py-3 rounded-xl text-xs font-bold transition-all active:scale-95"
                        style={{
                          background: active ? 'var(--primary)' : 'var(--dim)',
                          color: active ? '#000' : 'var(--text-dim)',
                          border: active ? '1.5px solid var(--primary)' : '1.5px solid transparent'
                        }}
                      >
                        <span className="text-xl leading-none">{m.emoji}</span>
                        {t(m.tKey)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target */}
              <div className="mb-4">
                <div className="section-label mb-2">{t('challenges.dialog.targetLabel')}</div>
                <div className="grid grid-cols-4 gap-2">
                  {CHALLENGE_TARGETS.map((tg) => {
                    const active = target === tg;
                    return (
                      <button
                        key={tg}
                        onClick={() => setTarget(tg)}
                        className="py-3 rounded-xl text-sm font-bold transition-all active:scale-95"
                        style={{
                          background: active ? 'var(--primary)' : 'var(--dim)',
                          color: active ? '#000' : 'var(--text-dim)',
                          border: active ? '1.5px solid var(--primary)' : '1.5px solid transparent'
                        }}
                      >
                        {tg}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Duration */}
              <div className="mb-5">
                <div className="section-label mb-2">{t('challenges.dialog.durationLabel')}</div>
                <div className="grid grid-cols-3 gap-2">
                  {CHALLENGE_DURATIONS.map((d) => {
                    const active = duration === d;
                    return (
                      <button
                        key={d}
                        onClick={() => setDuration(d)}
                        className="py-3 rounded-xl text-sm font-bold transition-all active:scale-95"
                        style={{
                          background: active ? 'var(--primary)' : 'var(--dim)',
                          color: active ? '#000' : 'var(--text-dim)',
                          border: active ? '1.5px solid var(--primary)' : '1.5px solid transparent'
                        }}
                      >
                        {t('challenges.dialog.days', { count: d })}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Send */}
              {sent ? (
                <div
                  className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold"
                  style={{ background: 'var(--primary)', color: '#000' }}
                >
                  <Check size={18} /> {t('challenges.dialog.sent')}
                </div>
              ) : (
                <Button fullWidth loading={sending} onClick={handleSend} leftIcon={<Swords size={16} />}>
                  {t('challenges.dialog.send')}
                </Button>
              )}

              <div className="text-[10px] text-faint mt-3 text-center leading-relaxed">
                {t('challenges.dialog.hint')}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
