import { Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LeaderboardEntry } from '@/types';
import type { LeaderboardSort } from '@/hooks/useLeaderboard';
import { Avatar } from '@/components/ui/Avatar';
import { formatNumber } from '@/lib/utils';

interface Props {
  entries: LeaderboardEntry[];
  myUid: string | null;
  sortBy: LeaderboardSort;
  onSortChange: (sort: LeaderboardSort) => void;
}

const RANK_STYLES = [
  { bg: 'linear-gradient(135deg, #fbbf24, #f59e0b)', color: '#000', label: '🥇' },
  { bg: 'linear-gradient(135deg, #d1d5db, #9ca3af)', color: '#000', label: '🥈' },
  { bg: 'linear-gradient(135deg, #d97706, #92400e)', color: '#fff', label: '🥉' }
];

export function LeaderboardList({ entries, myUid, sortBy, onSortChange }: Props) {
  const { t } = useTranslation();

  const sorts: { id: LeaderboardSort; label: string; emoji: string }[] = [
    { id: 'streak',        label: t('friends.leaderboard.sortStreak'), emoji: '🔥' },
    { id: 'totalReps',     label: t('friends.leaderboard.sortReps'),   emoji: '💪' },
    { id: 'completedDays', label: t('friends.leaderboard.sortDays'),   emoji: '✅' }
  ];

  if (entries.length === 0) {
    return (
      <div
        className="card p-6 text-center"
        style={{ color: 'var(--text-faint)' }}
      >
        <Trophy size={32} className="mx-auto mb-2 opacity-50" />
        <div className="text-sm font-bold mb-1">{t('friends.leaderboard.empty')}</div>
        <div className="text-xs">
          {t('friends.leaderboard.emptyHint')}
        </div>
      </div>
    );
  }

  return (
    <div className="card p-4">
      {/* Sort tabs */}
      <div
        className="flex items-center gap-1 p-1 rounded-xl mb-3"
        style={{ background: 'var(--dim)' }}
      >
        {sorts.map((s) => (
          <button
            key={s.id}
            onClick={() => onSortChange(s.id)}
            className="flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all"
            style={{
              background: sortBy === s.id ? 'var(--primary)' : 'transparent',
              color: sortBy === s.id ? '#000' : 'var(--text-faint)'
            }}
          >
            <span>{s.emoji}</span>
            {s.label}
          </button>
        ))}
      </div>

      {/* Entries */}
      <div className="space-y-2">
        {entries.map((entry) => {
          const isMe = entry.uid === myUid;
          const rankStyle = entry.rank <= 3 ? RANK_STYLES[entry.rank - 1] : null;
          const metricValue =
            sortBy === 'streak'
              ? entry.streak
              : sortBy === 'totalReps'
                ? entry.totalReps
                : entry.completedDays;
          const metricUnit =
            sortBy === 'streak' || sortBy === 'completedDays'
              ? t('common.days')
              : t('common.reps');
          const metricEmoji =
            sortBy === 'streak' ? '🔥' : sortBy === 'totalReps' ? '💪' : '✅';

          return (
            <div
              key={entry.uid}
              className="flex items-center gap-3 p-3 rounded-xl transition-all"
              style={{
                background: isMe ? 'var(--primary-soft)' : 'var(--dim)',
                border: isMe ? '1.5px solid var(--primary)' : '1.5px solid transparent'
              }}
            >
              {/* Rank badge */}
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center font-display text-lg shrink-0"
                style={
                  rankStyle
                    ? { background: rankStyle.bg, color: rankStyle.color }
                    : {
                        background: 'var(--card-elev)',
                        color: 'var(--text-faint)'
                      }
                }
              >
                {rankStyle ? rankStyle.label : entry.rank}
              </div>

              <Avatar src={entry.photoURL} name={entry.displayName} size={38} />

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate flex items-center gap-1.5">
                  {entry.displayName}
                  {isMe && (
                    <span
                      className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full"
                      style={{ background: 'var(--primary)', color: '#000' }}
                    >
                      {t('friends.leaderboard.you')}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-faint mt-0.5 flex items-center gap-2">
                  <span>🔥 {entry.streak}</span>
                  <span>·</span>
                  <span>💪 {formatNumber(entry.totalReps)}</span>
                  <span>·</span>
                  <span>✅ {entry.completedDays}</span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div
                  className="font-display text-xl leading-none"
                  style={{ color: rankStyle ? '#f59e0b' : 'var(--primary)' }}
                >
                  {formatNumber(metricValue)}
                </div>
                <div className="text-[10px] text-faint mt-0.5">
                  {metricEmoji} {metricUnit}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
