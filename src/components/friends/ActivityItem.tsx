import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { ActivityType, FriendActivity } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { relativeTime } from '@/lib/dates';
import { formatNumber } from '@/lib/utils';

interface Props {
  activity: FriendActivity;
}

const ACTIVITY_EMOJI: Record<ActivityType, { emoji: string; color: string }> = {
  completed_day:        { emoji: '🎉', color: '#22c55e' },
  streak_milestone:     { emoji: '🔥', color: '#f59e0b' },
  personal_record:      { emoji: '🏆', color: '#a78bfa' },
  level_up:             { emoji: '⭐', color: '#0ea5e9' },
  achievement_unlocked: { emoji: '🏅', color: '#ec4899' }
};

export function ActivityItem({ activity }: Props) {
  const { t } = useTranslation();
  const cfg = ACTIVITY_EMOJI[activity.type];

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
          <span style={{ color: 'var(--text-dim)' }}>{titleText}</span>
        </div>
        <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-faint)' }}>
          {relativeTime(activity.timestamp)}
        </div>
      </div>
    </motion.div>
  );
}
