import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Friendship } from '@/types';
import { otherUserInfo, acceptFriendRequest, rejectFriendRequest } from '@/lib/friends';
import { Avatar } from '@/components/ui/Avatar';
import { useUIStore } from '@/store/uiStore';
import { Spinner } from '@/components/ui/Spinner';

interface Props {
  friendship: Friendship;
  myUid: string;
  /** If true, this is a request RECEIVED (show accept/reject) */
  incoming: boolean;
}

export function FriendRequestCard({ friendship, myUid, incoming }: Props) {
  const { t } = useTranslation();
  const info = otherUserInfo(friendship, myUid);
  const [busy, setBusy] = useState<'accept' | 'reject' | null>(null);
  const pushToast = useUIStore((s) => s.pushToast);

  async function accept() {
    setBusy('accept');
    try {
      await acceptFriendRequest(friendship.id);
      pushToast({
        message: t('friends.request.accepted', { name: info.name }),
        type: 'celebrate',
        emoji: '🤝'
      });
    } catch {
      pushToast({ message: t('common.error'), type: 'error' });
      setBusy(null);
    }
  }

  async function reject() {
    setBusy('reject');
    try {
      await rejectFriendRequest(friendship.id);
    } catch {
      setBusy(null);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: incoming ? -20 : 20 }}
      className="flex items-center gap-3 p-3 rounded-xl"
      style={{
        background: 'var(--dim)',
        border: incoming ? '1.5px solid #00e5a044' : '1.5px solid transparent'
      }}
    >
      <Avatar src={info.photo} name={info.name} size={42} />
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm truncate">{info.name}</div>
        <div className="text-xs text-faint truncate">@{info.handle}</div>
        {!incoming && (
          <div className="text-[10px] text-faint mt-0.5">{t('friends.list.pending')}</div>
        )}
      </div>

      {incoming ? (
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={accept}
            disabled={!!busy}
            className="w-9 h-9 rounded-lg flex items-center justify-center active:scale-90 transition-transform"
            style={{ background: 'var(--primary)', color: '#000' }}
            aria-label={t('friends.request.accept')}
          >
            {busy === 'accept' ? <Spinner size="sm" /> : <Check size={18} strokeWidth={2.8} />}
          </button>
          <button
            onClick={reject}
            disabled={!!busy}
            className="w-9 h-9 rounded-lg flex items-center justify-center active:scale-90 transition-transform"
            style={{
              background: 'var(--card-elev)',
              color: 'var(--text-faint)',
              border: '1.5px solid var(--border)'
            }}
            aria-label={t('friends.request.reject')}
          >
            {busy === 'reject' ? <Spinner size="sm" /> : <X size={16} />}
          </button>
        </div>
      ) : (
        <button
          onClick={reject}
          disabled={!!busy}
          className="px-3 h-9 rounded-lg text-xs font-bold active:scale-95 transition-transform"
          style={{
            background: 'var(--card-elev)',
            color: 'var(--text-faint)',
            border: '1.5px solid var(--border)'
          }}
        >
          {busy === 'reject' ? '...' : t('friends.request.cancel')}
        </button>
      )}
    </motion.div>
  );
}
