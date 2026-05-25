import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Download, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import type { UpdateStage } from '@/lib/pwa';

function stageKey(stage: UpdateStage): string {
  switch (stage) {
    case 'downloading':
      return 'pwa.update.downloading';
    case 'installing':
      return 'pwa.update.installing';
    case 'finalizing':
      return 'pwa.update.finalizing';
    case 'ready':
    case 'reloading':
      return 'pwa.update.refreshing';
    default:
      return 'pwa.update.subtitle';
  }
}

export function UpdatePrompt() {
  const { t } = useTranslation();
  const { updateAvailable, applyUpdate, updateStage, updateProgress, updating } =
    usePWAInstall();

  if (!updateAvailable || !applyUpdate) return null;

  const finished = updateStage === 'ready' || updateStage === 'reloading';
  const title = updating ? t('pwa.update.updatingTitle') : t('pwa.update.title');
  const subtitle = t(stageKey(updateStage));

  return (
    <AnimatePresence>
      <motion.div
        key="pwa-update"
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -60, opacity: 0 }}
        transition={{ type: 'spring', damping: 24, stiffness: 280 }}
        className="fixed top-3 inset-x-3 z-[200] max-w-md mx-auto rounded-2xl shadow-xl pointer-events-auto overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
          color: '#fff'
        }}
      >
        <div className="pl-3 pr-2 py-2 flex items-center gap-3">
          <motion.div
            animate={
              finished
                ? { scale: [1, 1.15, 1] }
                : updating
                ? { rotate: 360 }
                : { rotate: [0, -8, 8, 0] }
            }
            transition={
              finished
                ? { duration: 0.6, repeat: Infinity }
                : updating
                ? { duration: 1.2, repeat: Infinity, ease: 'linear' }
                : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            }
            className="shrink-0"
          >
            {finished ? (
              <CheckCircle2 size={20} strokeWidth={2.5} />
            ) : updating ? (
              <Download size={18} strokeWidth={2.5} />
            ) : (
              <RefreshCw size={18} strokeWidth={2.5} />
            )}
          </motion.div>

          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm leading-tight">{title}</div>
            <div className="text-[10px] opacity-90 leading-tight">
              {updating ? `${subtitle} · ${updateProgress}%` : subtitle}
            </div>
          </div>

          {!updating && (
            <button
              onClick={() => void applyUpdate()}
              className="px-3 py-1.5 rounded-lg text-xs font-bold active:scale-95 transition-transform"
              style={{ background: '#fff', color: '#8b5cf6' }}
            >
              {t('pwa.update.apply')}
            </button>
          )}
        </div>

        {/* Progress track */}
        <div className="h-1.5 w-full bg-white/20 relative overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 bg-white"
            initial={{ width: 0 }}
            animate={{ width: `${updating ? updateProgress : 0}%` }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
          />
          {updating && !finished && (
            <motion.div
              className="absolute inset-y-0 w-1/3 bg-white/40 blur-sm"
              animate={{ x: ['-33%', '300%'] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
