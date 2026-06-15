import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import type { DecryptedMessage } from '@/types';

interface Props {
  message: DecryptedMessage;
  mine: boolean;
}

export function MessageBubble({ message, mine }: Props) {
  const { t } = useTranslation();
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.18 }}
      className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className="max-w-[78%] rounded-2xl px-3.5 py-2"
        style={{
          background: mine ? 'var(--primary)' : 'var(--dim)',
          color: mine ? '#06140f' : 'var(--text)',
          borderBottomRightRadius: mine ? 4 : undefined,
          borderBottomLeftRadius: mine ? undefined : 4
        }}
      >
        {message.failed ? (
          <span className="flex items-center gap-1.5 text-sm italic" style={{ opacity: 0.7 }}>
            <Lock size={12} /> {t('chat.cantDecrypt')}
          </span>
        ) : (
          <span className="text-sm whitespace-pre-wrap break-words">{message.text}</span>
        )}
        <span
          className="block text-[9px] mt-0.5 text-right"
          style={{ opacity: 0.6 }}
        >
          {format(message.createdAt, 'HH:mm')}
        </span>
      </div>
    </motion.div>
  );
}
