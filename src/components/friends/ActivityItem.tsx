import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { ActivityType, FriendActivity } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { relativeTime } from '@/lib/dates';
import { formatNumber } from '@/lib/utils';
import { giveKudos, removeKudos } from '@/lib/friends';

interface Props {
  activity: FriendActivity;
  myUid: string | null;
}

const ACTIVITY_EMOJI: Record<ActivityType, { emoji: string; color: string }> = {
  completed_day:        { emoji: '🎉', color: '#22c55e' },
  streak_milestone:     { emoji: '🔥', color: '#f59e0b' },
  personal_record:      { emoji: '🏆', color: '#a78bfa' },
  level_up:             { emoji: '⭐', color: '#0ea5e9' },
  achievement_unlocked: { emoji: '🏅', color: '#ec4899' }
};

export function ActivityItem({ activity, myUid }: Props) {
  const { t } = useTranslation();
  const cfg = ACTIVITY_EMOJI[activity.type];

  const givers = activity.kudosGivers ?? [];
  const hasGiven = myUid ? givers.includes(myUid) : false;
  const [toggling, setToggling] = useState(false);
  // Optimistic local override: null = use server value
  const [localGiven, setLocalGiven] = useState<boolean | null>(null);
  const [localCount, setLocalCount] = useState<number | null>(null);

  const displayGiven = localGiven !== null ? localGiven : hasGiven;
  const displayCount = localCount !== null ? localCount : givers.length;

  async function handleKudos() {
    if (!myUid || toggling) return;
    setToggling(true);
    const wasGiven = displayGiven;
    // Optimistic update
    setLocalGiven(!wasGiven);
    setLocalCount(displayCount + (wasGiven ? -1 : 1));
    try {
      if (wasGiven) {
        await removeKudos(activity.id, myUid);
      } else {
        await giveKudos(activity.id, myUid);
      }
    } catch {
      // Revert on error
      setLocalGiven(wasGiven);
      setLocalCount(displayCount);
    } finally {
      setToggling(false);
    }
  }

  const titleText = t(`friends.activity.types.${activity.type}`, {
    totalReps: activity.data.totalReps ? formatNumber(activity.data.totalReps) : '?',
    streak: activity.data.streak ?? '?',
    exerciseId: activity.data.exerciseId ?? '?',
    recordValue: activity.data.recordValue ?? '?',
    level: activity.data.level ?? '?'
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3 p-3 rounded-xl"
      style={{ background: 'var(--dim)' }}
    >
      <div className="relative shrink-0">
        <Avatar src={activity.userPhoto} name={activity.userDisplayName} size={40} />
        <div
          className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-sm border-2"
          style={{ background: cfg.color, borderColor: 'var(--dim)' }}
        >
          {cfg.emoji}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm leading-snug">
          <b style={{ color: 'var(--text)' }}>{activity.userDisplayName}</b>{' '}
          <span style={{ color: 'var(--text-dim)' }}>{titleText}</span>
        </div>
        <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-faint)' }}>
          {relativeTime(activity.timestamp)}
        </div>
      </div>

      {/* Kudos button — only for friends' activities, not own */}
      {myUid && activity.userId !== myUid && (
        <button
          onClick={handleKudos}
          disabled={toggling}
          className="flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-lg shrink-0 transition-all active:scale-90"
          style={{
            background: displayGiven ? 'rgba(251,191,36,0.18)' : 'var(--card-elev)',
            border: displayGiven ? '1px solid rgba(251,191,36,0.45)' : '1px solid transparent',
            opacity: toggling ? 0.6 : 1
          }}
        >
          <span className="text-base leading-none" style={{ filter: displayGiven ? 'none' : 'grayscale(1)' }}>
            🔥
          </span>
          {displayCount > 0 && (
            <span
              className="text-[9px] font-bold leading-none"
              style={{ color: displayGiven ? '#f59e0b' : 'var(--text-faint)' }}
            >
              {displayCount}
            </span>
          )}
        </button>
      )}

      {/* Show kudos count on own activities */}
      {myUid && activity.userId === myUid && displayCount > 0 && (
        <div
          className="flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-lg shrink-0"
          style={{ background: 'rgba(251,191,36,0.12)' }}
        >
          <span className="text-base leading-none">🔥</span>
          <span className="text-[9px] font-bold leading-none" style={{ color: '#f59e0b' }}>
            {displayCount}
          </span>
        </div>
      )}
    </motion.div>
  );
}
