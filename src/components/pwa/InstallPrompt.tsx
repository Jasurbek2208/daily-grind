import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useUIStore } from '@/store/uiStore';

const DISMISS_KEY = 'dg_install_dismissed';
/** Don't show again for this many days after user dismisses */
const DISMISS_DAYS = 7;

function wasRecentlyDismissed(): boolean {
  const v = localStorage.getItem(DISMISS_KEY);
  if (!v) return false;
  const ts = parseInt(v);
  if (isNaN(ts)) return false;
  return Date.now() - ts < DISMISS_DAYS * 24 * 60 * 60 * 1000;
}

export function InstallPrompt() {
  const { t } = useTranslation();
  const { installable, installed, install } = usePWAInstall();
  const pushToast = useUIStore((s) => s.pushToast);
  const [dismissed, setDismissed] = useState(wasRecentlyDismissed());

  if (installed || !installable || dismissed) return null;

  async function handleInstall() {
    const result = await install();
    if (result === 'accepted') {
      pushToast({
        message: t('toast.installed'),
        type: 'celebrate',
        emoji: '📲'
      });
    }
  }

  function handleDismiss() {
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
    setDismissed(true);
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 22, stiffness: 250 }}
        className="fixed bottom-20 inset-x-3 z-30 max-w-md mx-auto rounded-2xl p-4 shadow-2xl pointer-events-auto"
        style={{
          background: 'linear-gradient(135deg, var(--card), var(--primary-soft))',
          border: '1.5px solid var(--primary)',
          boxShadow: '0 8px 32px rgba(0, 229, 160, 0.25)'
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'var(--primary)' }}
          >
            <Download size={20} color="#000" strokeWidth={2.5} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm">{t('pwa.install.title')}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-dim)' }}>
              {t('pwa.install.subtitle')}
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="w-8 h-8 rounded-lg flex items-center justify-center active:scale-90 shrink-0"
            style={{ color: 'var(--text-faint)' }}
            aria-label={t('common.close')}
          >
            <X size={16} />
          </button>
        </div>
        <div className="flex gap-2 mt-3">
          <button
            onClick={handleDismiss}
            className="flex-1 py-2 rounded-lg text-xs font-bold active:scale-95 transition-transform"
            style={{
              background: 'transparent',
              color: 'var(--text-faint)',
              border: '1.5px solid var(--border)'
            }}
          >
            {t('pwa.install.later')}
          </button>
          <button
            onClick={handleInstall}
            className="flex-[2] py-2 rounded-lg text-xs font-bold active:scale-95 transition-transform"
            style={{ background: 'var(--primary)', color: '#000' }}
          >
            {t('pwa.install.installNow')}
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
