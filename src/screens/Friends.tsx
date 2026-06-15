import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { UserPlus, Trophy, Users, Newspaper, Swords, Gift } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import { useLayoutContext } from '@/components/layout/AppLayout';
import { useFriends } from '@/hooks/useFriends';
import { useConversations } from '@/hooks/useConversations';
import { otherUid } from '@/lib/friends';
import { useLeaderboard, type LeaderboardSort } from '@/hooks/useLeaderboard';
import {
  usePeriodLeaderboard,
  type LeaderboardPeriod,
  type PeriodSort
} from '@/hooks/usePeriodLeaderboard';
import { useActivityFeed } from '@/hooks/useActivityFeed';
import { useChallenges } from '@/hooks/useChallenges';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { FriendCard } from '@/components/friends/FriendCard';
import { FriendRequestCard } from '@/components/friends/FriendRequestCard';
import { AddFriendDialog } from '@/components/friends/AddFriendDialog';
import { LeaderboardList } from '@/components/friends/LeaderboardList';
import { ActivityItem } from '@/components/friends/ActivityItem';
import { ChallengesSection } from '@/components/friends/ChallengesSection';
import { FriendProfileModal } from '@/components/friends/FriendProfileModal';
import { ChatModal } from '@/components/chat/ChatModal';
import { ReferralsTab } from '@/components/referrals/ReferralsTab';

type Tab = 'leaderboard' | 'friends' | 'referrals' | 'activity' | 'challenges';

export function Friends() {
  const { t } = useTranslation();
  const myUid = useAuthStore((s) => s.user?.uid ?? null);
  const myProfile = useUserStore((s) => s.profile);
  const { chatIdentity } = useLayoutContext();
  const friends = useFriends(myUid);
  const { unreadByUid } = useConversations(myUid);
  const challenges = useChallenges(myUid);
  const [tab, setTab] = useState<Tab>('leaderboard');
  const [chatTarget, setChatTarget] = useState<{ uid: string; name: string; photo: string | null } | null>(null);

  const openChat = (uid: string, name: string, photo: string | null) =>
    setChatTarget({ uid, name, photo });
  const [sortBy, setSortBy] = useState<LeaderboardSort>('streak');
  const [period, setPeriod] = useState<LeaderboardPeriod>('all');
  const [addOpen, setAddOpen] = useState(false);

  // Profile modal state
  const [profileUid, setProfileUid] = useState<string | null>(null);
  const [profileFriendshipId, setProfileFriendshipId] = useState<string | null>(null);

  const lbAll = useLeaderboard(myProfile, friends.friendUids, sortBy);
  const periodSort: PeriodSort = sortBy === 'streak' ? 'totalReps' : sortBy;
  const lbPeriod = usePeriodLeaderboard({
    myProfile,
    friendProfiles: lbAll.friendProfiles,
    period,
    sortBy: periodSort
  });

  // Active leaderboard depends on period
  const lbEntries = period === 'all' ? lbAll.entries : lbPeriod.entries;
  const myEntry = lbEntries.find((e) => e.uid === myUid) ?? null;
  const myRank = myEntry?.rank ?? null;
  const rival = myRank && myRank > 1
    ? lbEntries.find((e) => e.rank === myRank - 1) ?? null
    : null;
  let gapToRival = 0;
  if (rival && myEntry) {
    if (sortBy === 'streak') gapToRival = rival.streak - myEntry.streak;
    else if (sortBy === 'totalReps') gapToRival = rival.totalReps - myEntry.totalReps;
    else gapToRival = rival.completedDays - myEntry.completedDays;
  }

  const feed = useActivityFeed(myUid, friends.friendUids);

  const challengeBadge = challenges.incoming.length;

  const tabsList: { id: Tab; label: string; Icon: typeof Trophy; badge?: number }[] = [
    { id: 'leaderboard', label: t('friends.tabs.leaderboard'), Icon: Trophy },
    { id: 'challenges',  label: t('friends.tabs.challenges'),  Icon: Swords, badge: challengeBadge },
    { id: 'friends',     label: t('friends.tabs.friends'),     Icon: Users,    badge: friends.incomingRequests.length },
    { id: 'referrals',   label: t('friends.tabs.referrals'),   Icon: Gift },
    { id: 'activity',    label: t('friends.tabs.activity'),    Icon: Newspaper }
  ];

  function handlePeriodChange(p: LeaderboardPeriod) {
    setPeriod(p);
    if (p !== 'all' && sortBy === 'streak') setSortBy('totalReps');
  }

  function openProfile(uid: string, friendshipId: string | null = null) {
    if (!uid || uid === myUid) return;
    // Find friendship if not given
    if (!friendshipId) {
      const fs = friends.accepted.find(
        (f) => f.users[0] === uid || f.users[1] === uid
      );
      friendshipId = fs?.id ?? null;
    }
    setProfileUid(uid);
    setProfileFriendshipId(friendshipId);
  }

  return (
    <>
      <ScreenContainer
        title={t('friends.title')}
        subtitle={
          friends.accepted.length === 0
            ? t('friends.subtitle_none')
            : t('friends.subtitle', {
                count: friends.accepted.length,
                plural: friends.accepted.length === 1 ? '' : '',
                rank: myRank ?? '?'
              })
        }
        action={
          <Button
            size="sm"
            onClick={() => setAddOpen(true)}
            leftIcon={<UserPlus size={14} />}
          >
            {t('friends.add')}
          </Button>
        }
      >
        {/* Tabs */}
        <div
          className="flex items-center gap-1 p-1 rounded-xl overflow-x-auto"
          style={{ background: 'var(--card)' }}
        >
          {tabsList.map((tabItem) => {
            const active = tab === tabItem.id;
            const badge = tabItem.badge && tabItem.badge > 0 ? tabItem.badge : null;
            return (
              <button
                key={tabItem.id}
                onClick={() => setTab(tabItem.id)}
                className="flex-1 min-w-[78px] py-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all relative"
                style={{
                  background: active ? 'var(--primary)' : 'transparent',
                  color: active ? '#000' : 'var(--text-faint)'
                }}
              >
                <tabItem.Icon size={14} />
                {tabItem.label}
                {badge !== null && (
                  <span
                    className="absolute top-1 right-1 min-w-[18px] h-[18px] rounded-full text-[10px] font-bold flex items-center justify-center px-1"
                    style={{ background: '#ef4444', color: '#fff' }}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {tab === 'leaderboard' && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <LeaderboardList
                entries={lbEntries}
                myUid={myUid}
                sortBy={sortBy}
                onSortChange={setSortBy}
                period={period}
                onPeriodChange={handlePeriodChange}
                rival={rival}
                gapToRival={gapToRival}
                myRank={myRank}
                onEntryClick={(entry) => openProfile(entry.uid)}
              />

              {friends.accepted.length === 0 && (
                <div
                  className="card p-5 text-center"
                  style={{
                    background: 'linear-gradient(135deg, var(--card), var(--primary-soft))',
                    borderColor: 'var(--primary)'
                  }}
                >
                  <div className="text-3xl mb-2">🤝</div>
                  <div className="font-bold mb-2">{t('friends.list.addFirst')}</div>
                  <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-dim)' }}>
                    {t('friends.leaderboard.emptyHint')}
                  </p>
                  <Button onClick={() => setAddOpen(true)} leftIcon={<UserPlus size={16} />}>
                    {t('friends.list.addFirst')}
                  </Button>
                </div>
              )}
            </motion.div>
          )}

          {tab === 'challenges' && (
            <motion.div
              key="challenges"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {myUid ? (
                <ChallengesSection challenges={challenges} myUid={myUid} />
              ) : (
                <div className="card p-6 text-center text-sm" style={{ color: 'var(--text-faint)' }}>
                  {t('common.loading')}
                </div>
              )}
              {friends.accepted.length > 0 && (
                <div
                  className="card p-4 flex items-center gap-3"
                  style={{ background: 'linear-gradient(135deg, var(--card), var(--primary-soft))' }}
                >
                  <div className="text-2xl">⚔️</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm">{t('challenges.cta.title')}</div>
                    <div className="text-[11px] text-faint">{t('challenges.cta.hint')}</div>
                  </div>
                  <Button size="sm" onClick={() => setTab('friends')}>
                    {t('challenges.cta.button')}
                  </Button>
                </div>
              )}
            </motion.div>
          )}

          {tab === 'friends' && (
            <motion.div
              key="friends"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {friends.incomingRequests.length > 0 && (
                <div className="card p-4">
                  <div className="section-label mb-3">
                    ✉️ {t('friends.list.incoming', { count: friends.incomingRequests.length })}
                  </div>
                  <div className="space-y-2">
                    <AnimatePresence>
                      {friends.incomingRequests.map((f) => (
                        <FriendRequestCard
                          key={f.id}
                          friendship={f}
                          myUid={myUid!}
                          incoming
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              <div className="card p-4">
                <div className="section-label mb-3">
                  👥 {t('friends.list.title', { count: friends.accepted.length })}
                </div>
                {friends.loading ? (
                  <div className="flex justify-center py-6">
                    <Spinner />
                  </div>
                ) : friends.accepted.length === 0 ? (
                  <div
                    className="text-center py-6 rounded-xl"
                    style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
                  >
                    <div className="text-3xl mb-2">🤷</div>
                    <div className="text-sm">{t('friends.list.empty')}</div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <AnimatePresence>
                      {friends.accepted.map((f) => (
                        <FriendCard
                          key={f.id}
                          friendship={f}
                          myUid={myUid!}
                          unread={unreadByUid[otherUid(f, myUid!)] ?? 0}
                          onOpenProfile={openProfile}
                          onOpenChat={openChat}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {friends.outgoingRequests.length > 0 && (
                <div className="card p-4">
                  <div className="section-label mb-3">
                    📤 {t('friends.list.outgoing', { count: friends.outgoingRequests.length })}
                  </div>
                  <div className="space-y-2">
                    <AnimatePresence>
                      {friends.outgoingRequests.map((f) => (
                        <FriendRequestCard
                          key={f.id}
                          friendship={f}
                          myUid={myUid!}
                          incoming={false}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              <div
                className="card p-4 flex items-center gap-3"
                style={{ background: 'linear-gradient(135deg, var(--card), var(--primary-soft))' }}
              >
                <div className="text-2xl">🔗</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-faint">{t('friends.list.myHandle')}</div>
                  <div className="font-mono font-bold text-sm truncate">
                    @{myProfile?.handle}
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (myProfile?.handle) {
                      navigator.clipboard?.writeText('@' + myProfile.handle);
                    }
                  }}
                  className="px-3 h-9 rounded-lg text-xs font-bold active:scale-95"
                  style={{ background: 'var(--primary)', color: '#000' }}
                >
                  {t('friends.list.copyHandle')}
                </button>
              </div>
            </motion.div>
          )}

          {tab === 'referrals' && (
            <motion.div
              key="referrals"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <ReferralsTab myUid={myUid} onOpenProfile={(uid) => openProfile(uid)} />
            </motion.div>
          )}

          {tab === 'activity' && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <div className="card p-4">
                <div className="section-label mb-3">📰 {t('friends.activity.title')}</div>
                {feed.loading ? (
                  <div className="flex justify-center py-6">
                    <Spinner />
                  </div>
                ) : feed.activities.length === 0 ? (
                  <div
                    className="text-center py-8 rounded-xl"
                    style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
                  >
                    <div className="text-3xl mb-2">📭</div>
                    <div className="text-sm font-bold mb-1">{t('friends.activity.empty')}</div>
                    <div className="text-xs">
                      {t('friends.activity.emptyHint')}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {feed.activities.map((a) => (
                      <ActivityItem key={a.id} activity={a} myUid={myUid} />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </ScreenContainer>

      <AddFriendDialog open={addOpen} onClose={() => setAddOpen(false)} />

      <FriendProfileModal
        open={profileUid !== null}
        uid={profileUid}
        friendshipId={profileFriendshipId}
        myProfile={myProfile}
        onOpenChat={openChat}
        onClose={() => {
          setProfileUid(null);
          setProfileFriendshipId(null);
        }}
      />

      <ChatModal
        open={chatTarget !== null}
        myUid={myUid}
        friendUid={chatTarget?.uid ?? null}
        friendName={chatTarget?.name ?? ''}
        friendPhoto={chatTarget?.photo ?? null}
        identity={chatIdentity}
        onClose={() => setChatTarget(null)}
      />
    </>
  );
}
