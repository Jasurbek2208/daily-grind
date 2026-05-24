import { useState, useRef, type KeyboardEvent } from 'react';
import { Send, Square } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface Props {
  onSend: (text: string) => void;
  onAbort?: () => void;
  sending: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSend,
  onAbort,
  sending,
  disabled,
  placeholder
}: Props) {
  const { t } = useTranslation();
  const finalPlaceholder = placeholder ?? t('coach.placeholder');
  const [value, setValue] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);

  function autoResize() {
    if (!ref.current) return;
    ref.current.style.height = 'auto';
    ref.current.style.height = `${Math.min(ref.current.scrollHeight, 140)}px`;
  }

  function handleSubmit() {
    const trimmed = value.trim();
    if (!trimmed || sending || disabled) return;
    onSend(trimmed);
    setValue('');
    if (ref.current) ref.current.style.height = 'auto';
  }

  function handleKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  const canSend = value.trim().length > 0 && !sending && !disabled;

  return (
    <div
      className="flex items-end gap-2 p-2.5 rounded-2xl"
      style={{
        background: 'var(--card)',
        border: '1.5px solid var(--border)'
      }}
    >
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          autoResize();
        }}
        onKeyDown={handleKey}
        placeholder={finalPlaceholder}
        disabled={disabled}
        rows={1}
        className="flex-1 resize-none bg-transparent outline-none text-sm leading-relaxed py-1.5 px-1 min-h-[28px] max-h-[140px]"
        style={{ color: 'var(--text)' }}
      />

      {sending && onAbort ? (
        <motion.button
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          onClick={onAbort}
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 active:scale-90 transition-transform"
          style={{ background: '#ef4444', color: '#fff' }}
          aria-label={t('common.cancel')}
        >
          <Square size={14} fill="currentColor" />
        </motion.button>
      ) : (
        <button
          onClick={handleSubmit}
          disabled={!canSend}
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 active:scale-90 transition-all"
          style={{
            background: canSend
              ? 'linear-gradient(135deg, #8b5cf6, #ec4899)'
              : 'var(--dim)',
            color: canSend ? '#fff' : 'var(--text-faint)',
            boxShadow: canSend ? '0 2px 12px rgba(139, 92, 246, 0.4)' : 'none'
          }}
          aria-label={t('common.submit')}
        >
          <Send size={16} />
        </button>
      )}
    </div>
  );
}
