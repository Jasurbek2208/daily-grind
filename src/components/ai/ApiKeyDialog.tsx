import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Key, ExternalLink, X, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { validateApiKey } from '@/lib/deepseek';
import { useUIStore } from '@/store/uiStore';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (key: string) => void;
}

export function ApiKeyDialog({ open, onClose, onSave }: Props) {
  const [key, setKey] = useState('');
  const [show, setShow] = useState(false);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pushToast = useUIStore((s) => s.pushToast);

  async function handleSave() {
    const cleaned = key.trim();
    if (cleaned.length < 10) {
      setError("Kalit juda qisqa");
      return;
    }
    setValidating(true);
    setError(null);

    try {
      const ok = await validateApiKey(cleaned);
      if (!ok) {
        setError("Kalit ishlamadi. Tekshirib ko'ring.");
        return;
      }
      onSave(cleaned);
      pushToast({
        message: "AI Murabbiy faollashtirildi!",
        type: 'celebrate',
        emoji: '✨'
      });
      setKey('');
      onClose();
    } catch {
      setError("Tekshirish xatosi. Internetni tekshiring.");
    } finally {
      setValidating(false);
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
            style={{ background: 'rgba(0,0,0,0.6)' }}
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            className="fixed inset-x-0 bottom-0 z-[160] rounded-t-3xl pb-safe"
            style={{ background: 'var(--card)', borderTop: '1.5px solid var(--border)' }}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1.5 rounded-full" style={{ background: 'var(--border)' }} />
            </div>

            <div className="max-w-md mx-auto px-5 pb-6 overflow-y-auto" style={{ maxHeight: '85vh' }}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' }}
                  >
                    <Key size={20} className="text-white" />
                  </div>
                  <div>
                    <div className="font-display text-xl leading-tight">DeepSeek kaliti</div>
                    <div className="text-xs text-faint mt-0.5">AI Murabbiyni faollashtirish</div>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
                  style={{ background: 'var(--dim)' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Steps */}
              <div className="space-y-2 mb-4">
                <div className="text-xs font-bold uppercase tracking-wider text-faint mb-2">
                  Qanday olish:
                </div>
                {[
                  '1. platform.deepseek.com saytida ro\'yxatdan o\'ting',
                  '2. API Keys bo\'limiga kiring',
                  '3. "Create new API key" tugmasini bosing',
                  '4. Olingan kalitni shu yerga joylashtiring'
                ].map((step) => (
                  <div
                    key={step}
                    className="text-xs px-3 py-2 rounded-lg"
                    style={{ background: 'var(--dim)', color: 'var(--text-dim)' }}
                  >
                    {step}
                  </div>
                ))}
              </div>

              <a
                href="https://platform.deepseek.com/api_keys"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl mb-4 text-sm font-bold transition-all active:scale-95"
                style={{
                  background: 'var(--primary-soft)',
                  color: 'var(--primary)',
                  border: '1.5px solid var(--primary)'
                }}
              >
                DeepSeek saytiga o'tish <ExternalLink size={14} />
              </a>

              {/* Input */}
              <div className="mb-3">
                <label className="text-xs font-bold uppercase tracking-wider text-faint mb-1.5 block">
                  API kaliti
                </label>
                <div className="relative">
                  <input
                    type={show ? 'text' : 'password'}
                    value={key}
                    onChange={(e) => {
                      setKey(e.target.value);
                      setError(null);
                    }}
                    placeholder="sk-..."
                    className="input-base pr-11 h-12 font-mono text-sm"
                    autoFocus
                  />
                  <button
                    onClick={() => setShow((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ color: 'var(--text-faint)' }}
                    type="button"
                  >
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {error && (
                  <div className="text-xs mt-1.5 px-1" style={{ color: '#ef4444' }}>
                    {error}
                  </div>
                )}
              </div>

              {/* Privacy notice */}
              <div
                className="flex gap-2 p-3 rounded-xl mb-4 text-xs"
                style={{ background: '#f59e0b22', color: '#f59e0b' }}
              >
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <div style={{ color: 'var(--text-dim)' }}>
                  Kalit faqat sizning qurilmangizda saqlanadi (localStorage).
                  Hech qachon serverga yuborilmaydi. Har bir so'rov to'g'ridan-to'g'ri DeepSeek'ga boradi.
                </div>
              </div>

              <Button
                size="lg"
                fullWidth
                loading={validating}
                disabled={!key.trim()}
                onClick={handleSave}
              >
                Tekshirish va saqlash
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
