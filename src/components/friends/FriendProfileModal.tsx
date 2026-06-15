import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Flame,
  Trophy,
  Target,
  Calendar,
  Swords,
  UserMinus,
  X,
  GitCompare,
  MessageCircle
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { UserProfile } from '@/types';
import { useFriendProfile } from '@/hooks/useFriendProfile';
import { Avatar } from '@/components/ui/Avatar';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { formatNumber, levelFromXp } from '@/lib/utils';
import { EXERCISES } from '@/config/exercises';
import { removeFriend } from '@/lib/friends';
import { conversationHasMessages, deleteConversation, conversationId } from '@/lib/chat';
import { useSheetDrag } from '@/hooks/useSheetDrag';
import { useUIStore } from '@/store/uiStore';
import { CreateChallengeDialog } from './CreateChallengeDialog';
import { CompareModal } from './CompareModal';

interface Props {
  open: boolean;
  uid: string | null;
  friendshipId: string | null;
  myProfile: UserProfile | null;
  onClose: () => void;
  onOpenChat?: (uid: string, name: string, photo: string | null) => void;
}

export function FriendProfileModal({ open, uid, friendshipId, myProfile, onClose, onOpenChat }: Props) {
  const { t } = useTranslation();
  const { profile, loading } = useFriendProfile(open ? uid : null);
  const pushToast = useUIStore((s) => s.pushToast);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const { dragProps, startDrag } = useSheetDrag(onClose);

  const stats = profile?.stats;
  const level = useMemo(() => (stats ? levelFromXp(stats.xp ?? 0) : 0), [stats]);

  const topExercises = useMemo(() => {
    if (!stats?.perExercise) return [];
    return Object.entries(stats.perExercise)
      .map(([id, s]) => ({ id, ...s }))
      .filter((e) => e.totalReps > 0)
      .sort((a, b) => b.totalReps - a.totalReps)
      .slice(0, 4);
  }, [stats]);

  async function handleRemove() {
    if (!friendshipId || !profile || !myProfile) return;
    setRemoving(true);
    try {
      const hadChat = await conversationHasMessages(myProfile.uid, profile.uid);
      const message = hadChat
        ? t('friends.remove_confirm_chat', { name: profile.displayName })
        : t('friends.remove_confirm', { name: profile.displayName });
      if (!confirm(message)) {
        setRemoving(false);
        return;
      }
      if (hadChat) await deleteConversation(conversationId(myProfile.uid, profile.uid), myProfile.uid);
      await removeFriend(friendshipId);
      pushToast({ message: t('toast.friend_removed'), type: 'info' });
      onClose();
    } catch {
      pushToast({ message: t('common.error'), type: 'error' });
      setRemoving(false);
    }
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="bg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[140]"
              style={{ background: 'rgba(0,0,0,0.55)' }}
              onClick={onClose}
            />
            <motion.div
              key="sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              {...dragProps}
              className="fixed inset-x-0 bottom-0 z-[150] rounded-t-3xl pb-safe max-h-[92vh] overflow-y-auto"
              style={{ background: 'var(--card)', borderTop: '1.5px solid var(--border)' }}
            >
              <div
                className="flex justify-center pt-3 pb-2 sticky top-0 z-10 cursor-grab"
                onPointerDown={startDrag}
                style={{ background: 'var(--card)', touchAction: 'none' }}
              >
                <div className="w-10 h-1.5 rounded-full" style={{ background: 'var(--border)' }} />
              </div>

              <div className="max-w-md mx-auto px-5 pb-6">
                {/* Close */}
                <div className="flex justify-end -mt-1 mb-2">
                  <button
                    onClick={onClose}
                    className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
                    style={{ background: 'var(--dim)' }}
                    aria-label={t('common.close')}
                  >
                    <X size={18} />
                  </button>
                </div>

                {loading || !profile ? (
                  <div className="flex justify-center py-10">
                    <Spinner />
                  </div>
                ) : (
                  <>
                    {/* Header */}
                    <div className="flex flex-col items-center text-center mb-5">
                      <div className="relative">
                        <Avatar src={profile.photoURL} name={profile.displayName} size={92} />
                        <div
                          className="absolute -bottom-1 -right-1 px-2 h-7 rounded-full font-bold text-xs flex items-center gap-1 shadow-md"
                          style={{ background: 'var(--primary)', color: '#000' }}
                        >
                          ⭐ {t('friends.profile.level', { level })}
                        </div>
                      </div>
                      <div className="font-display text-2xl mt-3 truncate max-w-full">
                        {profile.displayName}
                      </div>
                      <div className="text-xs text-faint mt-0.5">@{profile.handle}</div>
                    </div>

                    {/* Quick stat tiles */}
                    <div className="grid grid-cols-3 gap-2 mb-5">
                      <StatTile
                        icon={<Flame size={18} />}
                        value={stats?.currentStreak ?? 0}
                        label={t('friends.profile.streak')}
                        color="#f59e0b"
                      />
                      <StatTile
                        icon={<Trophy size={18} />}
                        value={stats?.bestStreak ?? 0}
                        label={t('friends.profile.best')}
                        color="#a78bfa"
                      />
                      <StatTile
                        icon={<Calendar size={18} />}
                        value={stats?.totalCompletedDays ?? 0}
                        label={t('friends.profile.days')}
                        color="#22c55e"
                      />
                      <StatTile
                        icon={<Target size={18} />}
                        value={formatNumber(stats?.totalReps ?? 0)}
                        label={t('friends.profile.reps')}
                        color="#0ea5e9"
                        large
                      />
                      <StatTile
                        icon={<Trophy size={18} />}
                        value={formatNumber(stats?.xp ?? 0)}
                        label={t('friends.profile.xp')}
                        color="#ec4899"
                        large
                      />
                    </div>

                    {/* Top exercises */}
                    {topExercises.length > 0 && (
                      <div className="mb-5">
                        <div className="section-label mb-2">
                          🏅 {t('friends.profile.topExercises')}
                        </div>
                        <div className="space-y-2">
                          {topExercises.map((ex) => {
                            const meta = EXERCISES.find((e) => e.id === ex.id);
                            return (
                              <div
                                key={ex.id}
                                className="flex items-center gap-3 p-3 rounded-xl"
                                style={{ background: 'var(--dim)' }}
                              >
                                <div className="text-2xl">{meta?.emoji ?? '💪'}</div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-semibold text-sm capitalize truncate">
                                    {meta?.name ?? ex.id}
                                  </div>
                                  <div className="text-[10px] text-faint mt-0.5">
                                    {t('friends.profile.bestDay', { value: ex.bestDay })} ·{' '}
                                    {t('friends.profile.daysDone', { value: ex.daysCompleted })}
                                  </div>
                                </div>
                                <div
                                  className="font-display text-xl"
                                  style={{ color: meta?.color ?? 'var(--primary)' }}
                                >
                                  {formatNumber(ex.totalReps)}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Message (friends only) */}
                    {friendshipId && onOpenChat && (
                      <Button
                        fullWidth
                        leftIcon={<MessageCircle size={16} />}
                        onClick={() => {
                          onOpenChat(profile.uid, profile.displayName, profile.photoURL);
                          onClose();
                        }}
                        className="mb-2"
                      >
                        {t('chat.message')}
                      </Button>
                    )}

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <Button
                        variant="secondary"
                        leftIcon={<Swords size={16} />}
                        onClick={() => setChallengeOpen(true)}
                        disabled={!myProfile || myProfile.uid === profile.uid}
                      >
                        {t('friends.profile.challenge')}
                      </Button>
                      <Button
                        variant="secondary"
                        leftIcon={<GitCompare size={16} />}
                        onClick={() => setCompareOpen(true)}
                        disabled={!myProfile || myProfile.uid === profile.uid}
                      >
                        {t('friends.profile.compare')}
                      </Button>
                    </div>

                    {friendshipId && (
                      <Button
                        variant="ghost"
                        fullWidth
                        leftIcon={<UserMinus size={14} />}
                        loading={removing}
                        onClick={handleRemove}
                        className="!text-red-500"
                      >
                        {t('friends.profile.remove')}
                      </Button>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Nested dialogs */}
      {profile && myProfile && (
        <>
          <CreateChallengeDialog
            open={challengeOpen}
            myProfile={myProfile}
            opponent={profile}
            onClose={() => setChallengeOpen(false)}
          />
          <CompareModal
            open={compareOpen}
            mine={myProfile}
            theirs={profile}
            onClose={() => setCompareOpen(false)}
          />
        </>
      )}
    </>
  );
}

interface StatTileProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color: string;
  large?: boolean;
}

function StatTile({ icon, value, label, color, large }: StatTileProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-xl ${large ? 'col-span-1' : ''}`}
      style={{ background: 'var(--dim)', border: '1.5px solid transparent' }}
    >
      <div style={{ color }}>{icon}</div>
      <div className="font-display text-xl leading-none" style={{ color: 'var(--text)' }}>
        {value}
      </div>
      <div className="text-[10px] text-faint">{label}</div>
    </div>
  );
}
