import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Send, Lock, ChevronUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '@/components/ui/Avatar';
import { useFriendProfile } from '@/hooks/useFriendProfile';
import { useConversation } from '@/hooks/useConversation';
import type { ChatIdentity } from '@/lib/crypto';
import { MessageBubble } from './MessageBubble';

interface Props {
  open: boolean;
  myUid: string | null;
  friendUid: string | null;
  friendName: string;
  friendPhoto: string | null;
  identity: ChatIdentity | null;
  onClose: () => void;
}

export function ChatModal({ open, myUid, friendUid, friendName, friendPhoto, identity, onClose }: Props) {
  const { t } = useTranslation();
  const { profile: friendProfile } = useFriendProfile(open ? friendUid : null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    send,
    notifyTyping,
    otherTyping,
    canChat,
    keyError,
    awaitingFriendKey,
    loadMore,
    hasMore
  } = useConversation(myUid, friendUid, friendProfile?.publicKey, identity, open);

  // Auto-scroll to bottom on new messages / typing
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, otherTyping]);

  // Reset draft when closing
  useEffect(() => {
    if (!open) setDraft('');
  }, [open]);

  async function handleSend() {
    const text = draft.trim();
    if (!text || !canChat || sending) return;
    setSending(true);
    setDraft('');
    try {
      await send(text);
    } catch {
      setDraft(text); // restore on failure
    } finally {
      setSending(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 320 }}
          className="fixed inset-0 z-[170] flex flex-col"
          style={{ background: 'var(--bg)' }}
        >
          {/* Header */}
          <header
            className="shrink-0 pt-safe"
            style={{ background: 'var(--card)', borderBottom: '1.5px solid var(--border)' }}
          >
            <div className="max-w-md mx-auto px-3 py-2.5 flex items-center gap-2.5">
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 shrink-0"
                style={{ background: 'var(--dim)' }}
                aria-label={t('common.back')}
              >
                <ArrowLeft size={18} />
              </button>
              <Avatar src={friendPhoto} name={friendName} size={38} />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm truncate">{friendName}</div>
                <div className="text-[11px] truncate" style={{ color: otherTyping ? 'var(--primary)' : 'var(--text-faint)' }}>
                  {otherTyping ? (
                    t('chat.typing')
                  ) : (
                    <span className="flex items-center gap-1">
                      <Lock size={9} /> {t('chat.encrypted')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto">
            <div className="max-w-md mx-auto px-3 py-4 space-y-2">
              {hasMore && (
                <button
                  onClick={loadMore}
                  className="w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 active:scale-95"
                  style={{ background: 'var(--dim)', color: 'var(--text-dim)' }}
                >
                  <ChevronUp size={14} /> {t('chat.loadMore')}
                </button>
              )}

              {keyError && (
                <div className="text-center text-xs py-3 px-4 rounded-xl" style={{ background: '#f59e0b1a', color: '#f59e0b' }}>
                  {t('chat.keyError')}
                </div>
              )}

              {messages.length === 0 && !keyError && (
                <div className="text-center py-16" style={{ color: 'var(--text-faint)' }}>
                  <div className="text-4xl mb-3">{awaitingFriendKey ? '⏳' : '🔒'}</div>
                  <div className="text-sm font-semibold mb-1">
                    {awaitingFriendKey ? t('chat.awaitingKey') : t('chat.emptyTitle')}
                  </div>
                  <div className="text-xs px-8 leading-relaxed">
                    {awaitingFriendKey ? t('chat.awaitingKeyHint') : t('chat.emptyHint')}
                  </div>
                </div>
              )}

              {messages.map((m) => (
                <MessageBubble key={m.id} message={m} mine={m.senderUid === myUid} />
              ))}

              {otherTyping && (
                <div className="flex justify-start">
                  <div className="rounded-2xl px-4 py-3" style={{ background: 'var(--dim)' }}>
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: 'var(--text-faint)' }}
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          {/* Input */}
          <div
            className="shrink-0 pb-safe"
            style={{ background: 'var(--card)', borderTop: '1.5px solid var(--border)' }}
          >
            <div className="max-w-md mx-auto px-3 py-2.5 flex items-end gap-2">
              <textarea
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  notifyTyping();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                rows={1}
                disabled={!canChat}
                placeholder={canChat ? t('chat.placeholder') : t('chat.disabled')}
                className="flex-1 resize-none rounded-2xl px-4 py-2.5 text-sm outline-none max-h-28"
                style={{
                  background: 'var(--dim)',
                  border: '1.5px solid var(--border)',
                  color: 'var(--text)'
                }}
              />
              <button
                onClick={handleSend}
                disabled={!canChat || !draft.trim() || sending}
                className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition-transform disabled:opacity-40"
                style={{ background: 'var(--primary)', color: '#06140f' }}
                aria-label={t('common.submit')}
              >
                {sending ? (
                  <span className="w-[18px] h-[18px] rounded-full border-2 border-current border-t-transparent animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
