import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Confetti } from './Confetti';
import { Button } from '@/components/ui/Button';

interface Props {
  open: boolean;
  onClose: () => void;
  /** Current streak count to display */
  streak: number;
  /** Total reps completed today */
  totalReps: number;
}

export function DayCompletionCelebration({ open, onClose, streak, totalReps }: Props) {
  const { t } = useTranslation();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-6"
          style={{
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(10px)'
          }}
          onClick={onClose}
        >
          {/* Confetti layer */}
          <div className="absolute inset-0 pointer-events-none">
            <Confetti count={60} spread={400} />
          </div>

          {/* Card */}
          <motion.div
            initial={{ scale: 0.5, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', damping: 16, stiffness: 200 }}
            className="card relative max-w-sm w-full p-8 text-center"
            onClick={(e) => e.stopPropagation()}
            style={{
              background:
                'linear-gradient(160deg, var(--card), var(--card-elev))',
              borderColor: 'var(--primary)',
              boxShadow:
                '0 0 0 1px var(--primary), 0 30px 60px rgba(0, 229, 160, 0.25)'
            }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', delay: 0.1, damping: 12 }}
              className="text-7xl mb-3 leading-none"
            >
              🎉
            </motion.div>

            <div className="font-display text-5xl text-primary tracking-wider leading-none mb-2">
              {t('today.celebration.title')}
            </div>

            <p className="text-sm text-dim leading-relaxed mb-5">
              {t('today.summary.perfect')}
            </p>

            <div
              className="grid grid-cols-2 gap-3 mb-5 rounded-2xl p-4"
              style={{ background: 'var(--dim)' }}
            >
              <div>
                <div className="text-xl mb-1">🔥</div>
                <div
                  className="font-display text-3xl leading-none"
                  style={{ color: '#f59e0b' }}
                >
                  {streak + 1}
                </div>
                <div className="text-[10px] text-faint mt-1">{t('history.streak.label')} ({t('common.days')})</div>
              </div>
              <div>
                <div className="text-xl mb-1">💪</div>
                <div className="font-display text-3xl leading-none text-primary">
                  {totalReps}
                </div>
                <div className="text-[10px] text-faint mt-1">{t('today.celebration.totalReps', { count: totalReps })}</div>
              </div>
            </div>

            <Button onClick={onClose} size="lg" fullWidth>
              {t('common.continue')} 🚀
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
