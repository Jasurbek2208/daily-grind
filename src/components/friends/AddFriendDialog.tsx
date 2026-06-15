import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, UserPlus, X, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { findUserByHandle, sendFriendRequest } from '@/lib/friends';
import { useUserStore } from '@/store/userStore';
import { useUIStore } from '@/store/uiStore';
import { useSheetDrag } from '@/hooks/useSheetDrag';
import type { UserProfile } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function AddFriendDialog({ open, onClose }: Props) {
  const { t } = useTranslation();
  const myProfile = useUserStore((s) => s.profile);
  const pushToast = useUIStore((s) => s.pushToast);

  const [handle, setHandle] = useState('');
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<UserProfile | null | 'not_found'>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const { dragProps, startDrag } = useSheetDrag(() => {
    reset();
    onClose();
  });

  function reset() {
    setHandle('');
    setResult(null);
    setSent(false);
    setSearching(false);
    setSending(false);
  }

  async function handleSearch() {
    if (!handle.trim()) return;
    setSearching(true);
    setResult(null);
    setSent(false);
    try {
      const user = await findUserByHandle(handle);
      setResult(user ?? 'not_found');
    } catch {
      pushToast({ message: t('friends.addDialog.searchError'), type: 'error' });
    } finally {
      setSearching(false);
    }
  }

  async function handleSend() {
    if (!myProfile || !result || result === 'not_found') return;
    setSending(true);
    try {
      await sendFriendRequest(myProfile, result);
      setSent(true);
      pushToast({
        message: t('friends.request.sent', { name: result.displayName }),
        type: 'success',
        emoji: '✉️'
      });
      setTimeout(() => {
        reset();
        onClose();
      }, 1200);
    } catch (err) {
      pushToast({
        message: err instanceof Error ? err.message : t('common.error'),
        type: 'error'
      });
      setSending(false);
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
            style={{ background: 'rgba(0,0,0,0.5)' }}
            onClick={onClose}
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
              <div className="flex items-start justify-between mb-1">
                <div>
                  <div className="section-label">{t('friends.addDialog.title')}</div>
                  <div className="font-display text-2xl mt-1 flex items-center gap-2">
                    <UserPlus size={20} className="text-primary" />
                    {t('friends.addDialog.subtitle')}
                  </div>
                </div>
                <button
                  onClick={() => {
                    reset();
                    onClose();
                  }}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
                  style={{ background: 'var(--dim)' }}
                >
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-faint mt-1 mb-4">
                {t('friends.addDialog.description')}
              </p>

              <div className="flex gap-2 mb-4">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--text-faint)' }}
                  />
                  <input
                    autoFocus
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="@handle"
                    className="input-base pl-10 h-11"
                  />
                </div>
                <Button onClick={handleSearch} loading={searching} disabled={!handle.trim()}>
                  {t('friends.addDialog.search')}
                </Button>
              </div>

              {/* Result */}
              {result === 'not_found' && (
                <div
                  className="text-center py-4 rounded-xl"
                  style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
                >
                  <div className="text-2xl mb-1">🤷</div>
                  <div className="text-sm">{t('friends.addDialog.notFound')}</div>
                  <div className="text-xs mt-1">{t('friends.addDialog.notFoundHint')}</div>
                </div>
              )}

              {result && result !== 'not_found' && (
                <div
                  className="rounded-xl p-4"
                  style={{
                    background: 'var(--dim)',
                    border: '1.5px solid var(--primary)'
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar src={result.photoURL} name={result.displayName} size={48} />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold truncate">{result.displayName}</div>
                      <div className="text-xs text-faint">@{result.handle}</div>
                    </div>
                  </div>

                  {sent ? (
                    <div
                      className="flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold"
                      style={{ background: 'var(--primary)', color: '#000' }}
                    >
                      <Check size={16} /> {t('friends.addDialog.sent')}
                    </div>
                  ) : (
                    <Button fullWidth onClick={handleSend} loading={sending}>
                      {t('friends.addDialog.send')}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
