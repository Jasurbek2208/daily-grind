import { motion } from 'framer-motion';
import type { ActivityType, FriendActivity } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { relativeTime } from '@/lib/dates';
import { formatNumber } from '@/lib/utils';

interface Props {
  activity: FriendActivity;
}

const ACTIVITY_CONFIG: Record<
  ActivityType,
  { emoji: string; color: string; titleFn: (a: FriendActivity) => string }
> = {
  completed_day: {
    emoji: '🎉',
    color: '#22c55e',
    titleFn: (a) =>
      a.data.totalReps
        ? `kunni yakunladi (${formatNumber(a.data.totalReps)} ta)`
        : 'kunni yakunladi'
  },
  streak_milestone: {
    emoji: '🔥',
    color: '#f59e0b',
    titleFn: (a) => `${a.data.streak ?? '?'} kunlik streak'ga yetdi!`
  },
  personal_record: {
    emoji: '🏆',
    color: '#a78bfa',
    titleFn: (a) =>
      a.data.exerciseId && a.data.recordValue
        ? `yangi rekord: ${a.data.exerciseId} — ${a.data.recordValue}`
        : 'yangi shaxsiy rekord!'
  },
  level_up: {
    emoji: '⭐',
    color: '#0ea5e9',
    titleFn: (a) => `${a.data.level ?? '?'}-darajaga ko'tarildi`
  },
  achievement_unlocked: {
    emoji: '🏅',
    color: '#ec4899',
    titleFn: () => 'yangi yutuq oldi'
  }
};

export function ActivityItem({ activity }: Props) {
  const cfg = ACTIVITY_CONFIG[activity.type];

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
          style={{
            background: cfg.color,
            borderColor: 'var(--dim)'
          }}
        >
          {cfg.emoji}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm leading-snug">
          <b style={{ color: 'var(--text)' }}>{activity.userDisplayName}</b>{' '}
          <span style={{ color: 'var(--text-dim)' }}>{cfg.titleFn(activity)}</span>
        </div>
        <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-faint)' }}>
          {relativeTime(activity.timestamp)}
        </div>
      </div>
    </motion.div>
  );
}
