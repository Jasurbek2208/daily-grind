import { AnimatePresence, motion } from 'framer-motion';
import { Confetti } from '@/components/exercises/Confetti';
import type { AchievementStatus } from '@/lib/achievements';

interface Props {
  status: AchievementStatus | null;
  onClose: () => void;
}

export function AchievementUnlockCelebration({ status, onClose }: Props) {
  const open = status !== null;

  return (
    <AnimatePresence>
      {open && status && (
        <>
          {/* <Confetti count={50} duration={3000} /> */}
          <Confetti count={50} />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200]"
            style={{ background: 'rgba(0,0,0,0.65)' }}
            onClick={onClose}
          />

          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', damping: 16, stiffness: 200 }}
            className="fixed inset-x-4 top-1/2 z-[210] max-w-sm mx-auto -translate-y-1/2 rounded-3xl p-6 text-center pointer-events-auto"
            style={{
              background: 'linear-gradient(135deg, var(--card), var(--primary-soft))',
              border: '2px solid var(--primary)',
              boxShadow: '0 16px 48px rgba(0, 229, 160, 0.45), 0 0 0 1px var(--primary)'
            }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.15 }}
              className="text-[80px] leading-none mb-2"
            >
              {status.def.emoji}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">
                Yangi yutuq!
              </div>
              <div className="font-display text-3xl mb-2">{status.def.title}</div>
              <div className="text-sm mb-4" style={{ color: 'var(--text-dim)' }}>
                {status.def.description}
              </div>

              <div
                className="inline-block px-4 py-2 rounded-full font-display text-xl"
                style={{
                  background: 'var(--primary)',
                  color: '#000'
                }}
              >
                +{status.def.xp} XP
              </div>
            </motion.div>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              onClick={onClose}
              className="mt-5 w-full py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform"
              style={{
                background: 'var(--card-elev)',
                color: 'var(--text)',
                border: '1.5px solid var(--border)'
              }}
            >
              Davom etish
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
