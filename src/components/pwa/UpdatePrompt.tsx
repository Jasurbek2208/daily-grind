import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

export function UpdatePrompt() {
  const { updateAvailable, applyUpdate } = usePWAInstall();

  if (!updateAvailable || !applyUpdate) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -60, opacity: 0 }}
        transition={{ type: 'spring', damping: 24, stiffness: 280 }}
        className="fixed top-3 inset-x-3 z-[200] max-w-md mx-auto rounded-2xl pl-3 pr-2 py-2 flex items-center gap-3 shadow-xl pointer-events-auto"
        style={{
          background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
          color: '#fff'
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <RefreshCw size={18} strokeWidth={2.5} />
        </motion.div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-sm">Yangi versiya tayyor</div>
          <div className="text-[10px] opacity-90">Yangilash uchun bosing</div>
        </div>
        <button
          onClick={applyUpdate}
          className="px-3 py-1.5 rounded-lg text-xs font-bold active:scale-95 transition-transform"
          style={{ background: '#fff', color: '#8b5cf6' }}
        >
          Yangilash
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
