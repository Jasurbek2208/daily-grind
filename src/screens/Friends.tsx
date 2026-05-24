import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { UserPlus, Trophy, Users, Newspaper } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import { useFriends } from '@/hooks/useFriends';
import { useLeaderboard, type LeaderboardSort } from '@/hooks/useLeaderboard';
import { useActivityFeed } from '@/hooks/useActivityFeed';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { FriendCard } from '@/components/friends/FriendCard';
import { FriendRequestCard } from '@/components/friends/FriendRequestCard';
import { AddFriendDialog } from '@/components/friends/AddFriendDialog';
import { LeaderboardList } from '@/components/friends/LeaderboardList';
import { ActivityItem } from '@/components/friends/ActivityItem';

type Tab = 'leaderboard' | 'friends' | 'activity';

export function Friends() {
  const { t } = useTranslation();
  const myUid = useAuthStore((s) => s.user?.uid ?? null);
  const myProfile = useUserStore((s) => s.profile);
  const friends = useFriends(myUid);
  const [tab, setTab] = useState<Tab>('leaderboard');
  const [sortBy, setSortBy] = useState<LeaderboardSort>('streak');
  const [addOpen, setAddOpen] = useState(false);

  const lb = useLeaderboard(myProfile, friends.friendUids, sortBy);
  const feed = useActivityFeed(myUid, friends.friendUids);

  const tabsList: { id: Tab; label: string; Icon: typeof Trophy }[] = [
    { id: 'leaderboard', label: t('friends.tabs.leaderboard'), Icon: Trophy },
    { id: 'friends',     label: t('friends.tabs.friends'),     Icon: Users },
    { id: 'activity',    label: t('friends.tabs.activity'),    Icon: Newspaper }
  ];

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
                rank: lb.myRank ?? '?'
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
          className="flex items-center gap-1 p-1 rounded-xl"
          style={{ background: 'var(--card)' }}
        >
          {tabsList.map((tabItem) => {
            const active = tab === tabItem.id;
            const badge = tabItem.id === 'friends' && friends.incomingRequests.length > 0
              ? friends.incomingRequests.length
              : null;
            return (
              <button
                key={tabItem.id}
                onClick={() => setTab(tabItem.id)}
                className="flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all relative"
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
                entries={lb.entries}
                myUid={myUid}
                sortBy={sortBy}
                onSortChange={setSortBy}
                rival={lb.rival}
                gapToRival={lb.gapToRival}
                myRank={lb.myRank}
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

          {tab === 'friends' && (
            <motion.div
              key="friends"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {/* Incoming requests */}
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

              {/* Friends list */}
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
                        <FriendCard key={f.id} friendship={f} myUid={myUid!} />
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Outgoing requests */}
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

              {/* My handle info */}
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
    </>
  );
}
