import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useUIStore, type ToastType } from '@/store/uiStore';

const TYPE_STYLES: Record<ToastType, { bg: string; fg: string }> = {
  success: { bg: '#00e5a0', fg: '#06182b' },
  error: { bg: '#ef4444', fg: '#ffffff' },
  info: { bg: 'var(--card-elev)', fg: 'var(--text)' },
  celebrate: { bg: '#f59e0b', fg: '#1a0a00' }
};

export function Toaster() {
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);

  return (
    <div
      className="fixed inset-x-0 bottom-20 z-[300] flex flex-col items-center gap-2 px-4 pointer-events-none pb-safe"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const style = TYPE_STYLES[t.type];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl max-w-md font-semibold text-sm"
              style={{
                background: style.bg,
                color: style.fg,
                border: t.type === 'info' ? '1.5px solid var(--border)' : 'none'
              }}
              onClick={() => dismiss(t.id)}
              role="alert"
            >
              {t.emoji && <span className="text-lg leading-none">{t.emoji}</span>}
              <span className="flex-1">{t.message}</span>
              <button
                aria-label="Yopish"
                className="opacity-70 hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  dismiss(t.id);
                }}
              >
                <X size={16} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
