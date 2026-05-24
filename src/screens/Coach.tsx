import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Trash2, Settings as SettingsIcon, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import { useLayoutContext } from '@/components/layout/AppLayout';
import { useChat } from '@/hooks/useChat';
import { useAiKey } from '@/hooks/useAiKey';
import { ChatMessage } from '@/components/ai/ChatMessage';
import { ChatInput } from '@/components/ai/ChatInput';
import { TypingIndicator } from '@/components/ai/TypingIndicator';
import { SuggestedPrompts } from '@/components/ai/SuggestedPrompts';
import { ApiKeyDialog } from '@/components/ai/ApiKeyDialog';

export function Coach() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const uid = useAuthStore((s) => s.user?.uid ?? null);
  const profile = useUserStore((s) => s.profile);
  const { today, stats } = useLayoutContext();
  const { apiKey, setApiKey, hasKey } = useAiKey();

  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const chat = useChat({ uid, profile, today, stats, apiKey });

  // Auto-scroll to bottom on new messages / streaming
  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [chat.messages, chat.streaming?.content]);

  async function handleSend(text: string) {
    await chat.send(text);
  }

  async function handleClear() {
    if (!confirm(t('coach.clear_confirm'))) return;
    await chat.clear();
  }

  return (
    <div className="fixed inset-0 z-30 flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Custom header (overlaying app shell) */}
      <header
        className="shrink-0 pt-safe"
        style={{
          background: 'var(--card)',
          borderBottom: '1.5px solid var(--border)'
        }}
      >
        <div className="max-w-md mx-auto px-3 py-3 flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
            style={{ background: 'var(--dim)' }}
            aria-label={t('common.back')}
          >
            <ChevronLeft size={20} />
          </button>

          <div className="flex-1 min-w-0 flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                boxShadow: '0 2px 8px rgba(139, 92, 246, 0.4)'
              }}
            >
              <Sparkles size={16} className="text-white" />
            </div>
            <div>
              <div className="font-display text-base leading-none">{t('coach.title')}</div>
              <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-faint)' }}>
                {hasKey ? t('coach.subtitle_active') : t('coach.subtitle_nokey')}
              </div>
            </div>
          </div>

          <button
            onClick={() => setKeyDialogOpen(true)}
            className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
            style={{ background: 'var(--dim)', color: 'var(--text-dim)' }}
            aria-label={t('coach.keyDialog.keyLabel')}
          >
            <SettingsIcon size={16} />
          </button>

          {chat.messages.length > 0 && (
            <button
              onClick={handleClear}
              className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
              style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
              aria-label={t('coach.clear')}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </header>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
        style={{ background: 'var(--bg)' }}
      >
        <div className="max-w-md mx-auto px-3 py-4 space-y-3">
          {chat.messages.length === 0 && !chat.streaming ? (
            <SuggestedPrompts onPick={(text) => handleSend(text)} />
          ) : (
            <>
              {chat.messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}

              {chat.streaming && (
                <ChatMessage
                  message={{
                    id: chat.streaming.id,
                    role: 'assistant',
                    content: chat.streaming.content || '',
                    timestamp: Date.now()
                  }}
                  isStreaming
                />
              )}

              {chat.sending && !chat.streaming && (
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' }}
                  >
                    <Sparkles size={14} className="text-white" />
                  </div>
                  <div
                    className="rounded-2xl px-2 py-1"
                    style={{
                      background: 'var(--card-elev)',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <TypingIndicator />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Input */}
      <div
        className="shrink-0 pb-safe"
        style={{
          background: 'var(--bg)',
          borderTop: '1px solid var(--border)'
        }}
      >
        <div className="max-w-md mx-auto px-3 py-2">
          {!hasKey ? (
            <button
              onClick={() => setKeyDialogOpen(true)}
              className="w-full py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              style={{
                background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                color: '#fff',
                boxShadow: '0 4px 16px rgba(139, 92, 246, 0.4)'
              }}
            >
              <Sparkles size={16} /> {t('coach.activate')}
            </button>
          ) : (
            <ChatInput
              onSend={handleSend}
              onAbort={chat.abort}
              sending={chat.sending}
              placeholder={t('coach.placeholder')}
            />
          )}
        </div>
      </div>

      <ApiKeyDialog
        open={keyDialogOpen}
        onClose={() => setKeyDialogOpen(false)}
        onSave={(key) => setApiKey(key)}
      />
    </div>
  );
}
