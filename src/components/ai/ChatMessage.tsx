import { motion } from 'framer-motion';
import { Sparkles, AlertCircle } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { useUserStore } from '@/store/userStore';
import { format } from 'date-fns';

interface Props {
  message: ChatMessageType;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming }: Props) {
  const profile = useUserStore((s) => s.profile);

  // System messages (errors etc.) — centered banner style
  if (message.role === 'system') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-center my-2"
      >
        <div
          className="flex items-start gap-2 px-3 py-2 rounded-xl text-xs max-w-[85%]"
          style={{
            background: '#ef444422',
            border: '1px solid #ef444444',
            color: '#ef4444'
          }}
        >
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{message.content.replace(/^⚠️\s*/, '')}</span>
        </div>
      </motion.div>
    );
  }

  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      {isUser ? (
        <Avatar src={profile?.photoURL} name={profile?.displayName ?? 'You'} size={32} />
      ) : (
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{
            background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
            boxShadow: '0 2px 8px rgba(139, 92, 246, 0.4)'
          }}
        >
          <Sparkles size={16} className="text-white" strokeWidth={2.5} />
        </div>
      )}

      {/* Bubble */}
      <div className={`flex flex-col gap-1 max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className="rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
          style={
            isUser
              ? {
                  background: 'var(--primary)',
                  color: '#000',
                  borderBottomRightRadius: 6
                }
              : {
                  background: 'var(--card-elev)',
                  color: 'var(--text)',
                  borderBottomLeftRadius: 6,
                  border: '1px solid var(--border)'
                }
          }
        >
          {message.content}
          {isStreaming && (
            <motion.span
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="inline-block ml-0.5 w-1.5 h-3.5 align-middle rounded-sm"
              style={{ background: 'currentColor' }}
            />
          )}
        </div>
        {!isStreaming && (
          <div className="text-[9px] px-1" style={{ color: 'var(--text-faint)' }}>
            {format(message.timestamp, 'HH:mm')}
            {message.intent && message.intent.type !== 'unknown' && (
              <span className="ml-1.5 opacity-70">· {message.intent.type}</span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
