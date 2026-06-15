import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Share, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useSheetDrag } from '@/hooks/useSheetDrag';

const DISMISS_KEY = 'dg_ios_hint_dismissed';
const DISMISS_DAYS = 14;

function wasRecentlyDismissed(): boolean {
  const v = localStorage.getItem(DISMISS_KEY);
  if (!v) return false;
  return Date.now() - parseInt(v) < DISMISS_DAYS * 24 * 60 * 60 * 1000;
}

export function IosInstallHint() {
  const { t } = useTranslation();
  const { iosSafari, installed } = usePWAInstall();
  const [open, setOpen] = useState(false);
  const { dragProps, startDrag } = useSheetDrag(() => dismiss());

  // Show after 30 seconds on iOS Safari if not yet dismissed/installed
  useEffect(() => {
    if (!iosSafari || installed || wasRecentlyDismissed()) return;
    const timer = setTimeout(() => setOpen(true), 30000);
    return () => clearTimeout(timer);
  }, [iosSafari, installed]);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
    setOpen(false);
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
            style={{ background: 'rgba(0,0,0,0.6)' }}
            onClick={dismiss}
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

            <div className="max-w-md mx-auto px-5 pb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{ background: 'var(--primary)' }}
                  >
                    <Plus size={22} color="#000" strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="font-display text-lg">{t('pwa.ios.title')}</div>
                    <div className="text-xs text-faint">{t('pwa.ios.subtitle')}</div>
                  </div>
                </div>
                <button
                  onClick={dismiss}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
                  style={{ background: 'var(--dim)' }}
                  aria-label={t('common.close')}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3 mb-5">
                <Step
                  num={1}
                  text={t('pwa.ios.steps.1')}
                  icon={<Share size={18} className="inline" />}
                  text2={t('pwa.ios.steps.1b')}
                />
                <Step
                  num={2}
                  text={t('pwa.ios.steps.2')}
                  icon={<Plus size={18} className="inline" />}
                />
                <Step num={3} text={t('pwa.ios.steps.3')} />
              </div>

              <div
                className="text-xs text-center py-2 rounded-lg"
                style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
              >
                {t('pwa.ios.tip')}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Step({
  num,
  text,
  icon,
  text2
}: {
  num: number;
  text: string;
  icon?: React.ReactNode;
  text2?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center font-display text-sm shrink-0"
        style={{ background: 'var(--primary)', color: '#000' }}
      >
        {num}
      </div>
      <div className="text-sm">
        {text} {icon && <span className="mx-1 align-middle">{icon}</span>}
        {text2 && <span> {text2}</span>}
      </div>
    </div>
  );
}
