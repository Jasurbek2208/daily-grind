import { useState } from 'react';
import { motion } from 'framer-motion';
import { MoreVertical, UserMinus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Friendship } from '@/types';
import { otherUserInfo, removeFriend } from '@/lib/friends';
import { Avatar } from '@/components/ui/Avatar';
import { useUIStore } from '@/store/uiStore';

interface Props {
  friendship: Friendship;
  myUid: string;
}

export function FriendCard({ friendship, myUid }: Props) {
  const { t } = useTranslation();
  const info = otherUserInfo(friendship, myUid);
  const [menuOpen, setMenuOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const pushToast = useUIStore((s) => s.pushToast);

  async function handleRemove() {
    if (!confirm(t('friends.remove_confirm', { name: info.name }))) return;
    setRemoving(true);
    try {
      await removeFriend(friendship.id);
      pushToast({ message: t('toast.friend_removed'), type: 'info' });
    } catch (err) {
      pushToast({ message: t('common.error'), type: 'error' });
      setRemoving(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-center gap-3 p-3 rounded-xl"
      style={{ background: 'var(--dim)' }}
    >
      <Avatar src={info.photo} name={info.name} size={42} />
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm truncate">{info.name}</div>
        <div className="text-xs text-faint truncate">@{info.handle}</div>
      </div>
      <div className="relative">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          disabled={removing}
          className="w-9 h-9 rounded-lg flex items-center justify-center active:scale-90 transition-transform"
          style={{ background: 'var(--card-elev)', color: 'var(--text-faint)' }}
          aria-label={t('common.edit')}
        >
          <MoreVertical size={16} />
        </button>
        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-1 rounded-xl py-1 z-20 shadow-xl"
              style={{
                background: 'var(--card)',
                border: '1.5px solid var(--border)',
                minWidth: 160
              }}
            >
              <button
                onClick={() => {
                  setMenuOpen(false);
                  handleRemove();
                }}
                className="w-full px-3 py-2 flex items-center gap-2 text-sm hover:bg-[var(--dim)] text-left"
                style={{ color: '#ef4444' }}
              >
                <UserMinus size={14} />
                {t('common.delete')}
              </button>
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
}
