import { useEffect, useRef } from 'react';
import { Trophy, TrendingUp, TrendingDown, Minus, Sword } from 'lucide-react';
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
  rival: LeaderboardEntry | null;
  gapToRival: number;
  myRank: number | null;
}

const RANK_STYLES = [
  { bg: 'linear-gradient(135deg, #fbbf24, #f59e0b)', color: '#000', label: '🥇' },
  { bg: 'linear-gradient(135deg, #d1d5db, #9ca3af)', color: '#000', label: '🥈' },
  { bg: 'linear-gradient(135deg, #d97706, #92400e)', color: '#fff', label: '🥉' }
];

export function LeaderboardList({ entries, myUid, sortBy, onSortChange, rival, gapToRival, myRank }: Props) {
  const { t } = useTranslation();

  // Track initial ranks for position-change arrows (session-based)
  const initialRanksRef = useRef<Record<string, number> | null>(null);
  const prevEntriesRef = useRef<LeaderboardEntry[]>([]);

  useEffect(() => {
    if (entries.length > 0 && initialRanksRef.current === null) {
      const snapshot: Record<string, number> = {};
      entries.forEach((e) => { snapshot[e.uid] = e.rank; });
      initialRanksRef.current = snapshot;
    }
    prevEntriesRef.current = entries;
  }, [entries]);

  const sorts: { id: LeaderboardSort; label: string; emoji: string }[] = [
    { id: 'streak',        label: t('friends.leaderboard.sortStreak'), emoji: '🔥' },
    { id: 'totalReps',     label: t('friends.leaderboard.sortReps'),   emoji: '💪' },
    { id: 'completedDays', label: t('friends.leaderboard.sortDays'),   emoji: '✅' }
  ];

  if (entries.length === 0) {
    return (
      <div className="card p-6 text-center" style={{ color: 'var(--text-faint)' }}>
        <Trophy size={32} className="mx-auto mb-2 opacity-50" />
        <div className="text-sm font-bold mb-1">{t('friends.leaderboard.empty')}</div>
        <div className="text-xs">{t('friends.leaderboard.emptyHint')}</div>
      </div>
    );
  }

  const gapUnit =
    sortBy === 'streak'
      ? t('common.days')
      : sortBy === 'totalReps'
        ? t('common.reps')
        : t('common.days');

  // Motivational banner logic
  let bannerBg = '';
  let bannerText = '';
  let bannerIcon = '';

  if (myRank === 1 && entries.length > 1) {
    bannerBg = 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)';
    bannerText = t('friends.leaderboard.banner_first');
    bannerIcon = '👑';
  } else if (myRank === 2) {
    bannerBg = 'linear-gradient(135deg, var(--primary), #22c55e)';
    bannerText = t('friends.leaderboard.banner_second');
    bannerIcon = '⚡';
  } else if (myRank && myRank > 2 && rival) {
    bannerBg = 'linear-gradient(135deg, var(--card-elev), var(--primary-soft))';
    bannerText = t('friends.leaderboard.banner_behind', {
      gap: formatNumber(gapToRival),
      unit: gapUnit,
      name: rival.displayName
    });
    bannerIcon = '🎯';
  } else if (myRank === 1 && entries.length === 1) {
    bannerBg = 'linear-gradient(135deg, var(--primary-soft), var(--card-elev))';
    bannerText = t('friends.leaderboard.banner_solo');
    bannerIcon = '🤝';
  }

  return (
    <div className="card p-4 space-y-3">
      {/* Motivational banner */}
      {bannerText && (
        <div
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold"
          style={{ background: bannerBg, color: myRank === 1 && entries.length > 1 ? '#000' : 'var(--text)' }}
        >
          <span className="text-xl leading-none">{bannerIcon}</span>
          <span className="leading-snug">{bannerText}</span>
        </div>
      )}

      {/* Sort tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'var(--dim)' }}>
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
          const isRival = rival?.uid === entry.uid;
          const rankStyle = entry.rank <= 3 ? RANK_STYLES[entry.rank - 1] : null;

          const metricValue =
            sortBy === 'streak'
              ? entry.streak
              : sortBy === 'totalReps'
                ? entry.totalReps
                : entry.completedDays;
          const metricUnit =
            sortBy === 'streak' || sortBy === 'completedDays' ? t('common.days') : t('common.reps');
          const metricEmoji =
            sortBy === 'streak' ? '🔥' : sortBy === 'totalReps' ? '💪' : '✅';

          // Position change indicator
          let rankDelta = 0;
          if (initialRanksRef.current && initialRanksRef.current[entry.uid] !== undefined) {
            const initial = initialRanksRef.current[entry.uid]!;
            rankDelta = initial - entry.rank; // positive = moved up
          }

          return (
            <div
              key={entry.uid}
              className="flex items-center gap-3 p-3 rounded-xl transition-all"
              style={{
                background: isMe
                  ? 'var(--primary-soft)'
                  : isRival
                    ? 'rgba(239,68,68,0.08)'
                    : 'var(--dim)',
                border: isMe
                  ? '1.5px solid var(--primary)'
                  : isRival
                    ? '1.5px solid rgba(239,68,68,0.35)'
                    : '1.5px solid transparent'
              }}
            >
              {/* Rank badge */}
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center font-display text-lg shrink-0"
                style={
                  rankStyle
                    ? { background: rankStyle.bg, color: rankStyle.color }
                    : { background: 'var(--card-elev)', color: 'var(--text-faint)' }
                }
              >
                {rankStyle ? rankStyle.label : entry.rank}
              </div>

              <Avatar src={entry.photoURL} name={entry.displayName} size={38} />

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate flex items-center gap-1.5 flex-wrap">
                  {entry.displayName}
                  {isMe && (
                    <span
                      className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full"
                      style={{ background: 'var(--primary)', color: '#000' }}
                    >
                      {t('friends.leaderboard.you')}
                    </span>
                  )}
                  {isRival && !isMe && (
                    <span
                      className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full flex items-center gap-0.5"
                      style={{ background: 'rgba(239,68,68,0.18)', color: '#ef4444' }}
                    >
                      <Sword size={8} />
                      {t('friends.leaderboard.rival')}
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

              <div className="flex flex-col items-end gap-1 shrink-0">
                {/* Position change */}
                {rankDelta !== 0 && (
                  <div
                    className="flex items-center gap-0.5 text-[10px] font-bold"
                    style={{ color: rankDelta > 0 ? '#22c55e' : '#ef4444' }}
                  >
                    {rankDelta > 0
                      ? <TrendingUp size={11} />
                      : <TrendingDown size={11} />}
                    {Math.abs(rankDelta)}
                  </div>
                )}
                {rankDelta === 0 && initialRanksRef.current && initialRanksRef.current[entry.uid] !== undefined && (
                  <Minus size={10} style={{ color: 'var(--text-faint)' }} />
                )}

                <div
                  className="font-display text-xl leading-none"
                  style={{ color: rankStyle ? '#f59e0b' : 'var(--primary)' }}
                >
                  {formatNumber(metricValue)}
                </div>
                <div className="text-[10px] text-faint">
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
