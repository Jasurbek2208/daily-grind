import { motion } from 'framer-motion';
import { Sparkles, UserPlus, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import type { Referral, UserProfile } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { Spinner } from '@/components/ui/Spinner';
import { sendFriendRequest, findUserByHandle, friendshipId } from '@/lib/friends';
import { useUserStore } from '@/store/userStore';
import { useUIStore } from '@/store/uiStore';

interface Props {
  referral: Referral;
  /** Friendship docs you already have (so we can show "Already friends" instead of "Add") */
  alreadyFriendIds: Set<string>;
  /** Optional click handler — opens a profile preview if the user is also a friend */
  onOpen?: (uid: string) => void;
}

export function ReferralCard({ referral, alreadyFriendIds, onOpen }: Props) {
  const { t } = useTranslation();
  const myProfile = useUserStore((s) => s.profile);
  const pushToast = useUIStore((s) => s.pushToast);
  const [adding, setAdding] = useState(false);
  const [requested, setRequested] = useState(false);

  const fId = myProfile ? friendshipId(myProfile.uid, referral.referredUid) : '';
  const isFriend = alreadyFriendIds.has(fId);

  async function handleAdd() {
    if (!myProfile) return;
    setAdding(true);
    try {
      // Look up the latest profile so we send a fresh denormalized snapshot.
      const target: UserProfile | null = await findUserByHandle(referral.referredHandle);
      if (!target) {
        pushToast({ message: t('friends.addDialog.notFound'), type: 'error' });
        return;
      }
      await sendFriendRequest(myProfile, target);
      setRequested(true);
      pushToast({
        message: t('friends.request.sent', { name: target.displayName }),
        type: 'success',
        emoji: '✉️'
      });
    } catch (err) {
      pushToast({
        message: err instanceof Error ? err.message : t('common.error'),
        type: 'error'
      });
    } finally {
      setAdding(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-center gap-3 p-3 rounded-xl transition-all"
      style={{ background: 'var(--dim)' }}
    >
      <button
        onClick={() => isFriend && onOpen?.(referral.referredUid)}
        disabled={!isFriend}
        className="flex items-center gap-3 flex-1 min-w-0 text-left active:scale-[0.99] disabled:active:scale-100"
      >
        <Avatar
          src={referral.referredPhoto}
          name={referral.referredName}
          size={42}
        />
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm truncate">
            {referral.referredName}
          </div>
          <div className="text-xs text-faint truncate">
            @{referral.referredHandle}
          </div>
        </div>
        <div
          className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold shrink-0"
          style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
        >
          <Sparkles size={10} />+{referral.referrerReward}
        </div>
      </button>

      {isFriend ? (
        <div
          className="px-2.5 h-9 rounded-lg flex items-center gap-1 text-[11px] font-bold shrink-0"
          style={{ background: 'var(--card-elev)', color: 'var(--text-faint)' }}
        >
          <Check size={12} /> {t('referrals.card.friend')}
        </div>
      ) : requested ? (
        <div
          className="px-2.5 h-9 rounded-lg flex items-center gap-1 text-[11px] font-bold shrink-0"
          style={{ background: 'var(--card-elev)', color: 'var(--text-faint)' }}
        >
          <Check size={12} /> {t('friends.addDialog.sent')}
        </div>
      ) : (
        <button
          onClick={handleAdd}
          disabled={adding || !myProfile}
          className="h-9 px-2.5 rounded-lg flex items-center gap-1 text-[11px] font-bold active:scale-95 transition-transform shrink-0"
          style={{ background: 'var(--primary)', color: '#000' }}
          aria-label={t('referrals.card.addFriend')}
        >
          {adding ? (
            <Spinner size="sm" />
          ) : (
            <>
              <UserPlus size={12} /> {t('referrals.card.addFriend')}
            </>
          )}
        </button>
      )}
    </motion.div>
  );
}
