import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowUp, ArrowDown, Equal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { UserProfile } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { formatNumber, levelFromXp } from '@/lib/utils';

interface Props {
  open: boolean;
  mine: UserProfile;
  theirs: UserProfile;
  onClose: () => void;
}

interface Row {
  key: string;
  label: string;
  mine: number;
  theirs: number;
  emoji: string;
  /** higherWins=true → bigger value is better */
  higherWins: boolean;
  format?: (n: number) => string;
}

export function CompareModal({ open, mine, theirs, onClose }: Props) {
  const { t } = useTranslation();

  const rows = useMemo<Row[]>(() => {
    const m = mine.stats;
    const o = theirs.stats;
    return [
      {
        key: 'level',
        label: t('friends.profile.level_short'),
        mine: levelFromXp(m?.xp ?? 0),
        theirs: levelFromXp(o?.xp ?? 0),
        emoji: '⭐',
        higherWins: true
      },
      {
        key: 'streak',
        label: t('friends.profile.streak'),
        mine: m?.currentStreak ?? 0,
        theirs: o?.currentStreak ?? 0,
        emoji: '🔥',
        higherWins: true
      },
      {
        key: 'best',
        label: t('friends.profile.best'),
        mine: m?.bestStreak ?? 0,
        theirs: o?.bestStreak ?? 0,
        emoji: '🏆',
        higherWins: true
      },
      {
        key: 'reps',
        label: t('friends.profile.reps'),
        mine: m?.totalReps ?? 0,
        theirs: o?.totalReps ?? 0,
        emoji: '💪',
        higherWins: true,
        format: formatNumber
      },
      {
        key: 'days',
        label: t('friends.profile.days'),
        mine: m?.totalCompletedDays ?? 0,
        theirs: o?.totalCompletedDays ?? 0,
        emoji: '✅',
        higherWins: true
      },
      {
        key: 'xp',
        label: t('friends.profile.xp'),
        mine: m?.xp ?? 0,
        theirs: o?.xp ?? 0,
        emoji: '⚡',
        higherWins: true,
        format: formatNumber
      }
    ];
  }, [mine, theirs, t]);

  const wins = rows.reduce((acc, r) => {
    if (r.mine === r.theirs) return acc;
    const mineBetter = r.higherWins ? r.mine > r.theirs : r.mine < r.theirs;
    return mineBetter ? acc + 1 : acc;
  }, 0);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[160]"
            style={{ background: 'rgba(0,0,0,0.65)' }}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[170] max-w-md mx-auto rounded-3xl overflow-hidden"
            style={{ background: 'var(--card)', border: '1.5px solid var(--border)' }}
          >
            <div className="px-5 pt-4 pb-3 flex items-start justify-between">
              <div>
                <div className="section-label">{t('friends.compare.title')}</div>
                <div className="font-display text-lg mt-0.5">
                  {t('friends.compare.subtitle')}
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
                style={{ background: 'var(--dim)' }}
                aria-label={t('common.close')}
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 px-5 pb-3 gap-2">
              <ComparePlayer profile={mine} isMe />
              <ComparePlayer profile={theirs} />
            </div>

            <div className="px-5 pb-4 space-y-1.5">
              {rows.map((r) => (
                <CompareRow key={r.key} row={r} />
              ))}
            </div>

            <div
              className="px-5 py-3 text-center text-xs font-bold"
              style={{
                background: wins > rows.length / 2 ? 'var(--primary-soft)' : 'var(--dim)',
                color: wins > rows.length / 2 ? 'var(--primary)' : 'var(--text-dim)',
                borderTop: '1.5px solid var(--border)'
              }}
            >
              {wins > rows.length / 2
                ? t('friends.compare.youLead', { wins, total: rows.length })
                : wins === rows.length / 2
                ? t('friends.compare.tied')
                : t('friends.compare.theyLead', { wins: rows.length - wins, total: rows.length })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ComparePlayer({ profile, isMe }: { profile: UserProfile; isMe?: boolean }) {
  const { t } = useTranslation();
  return (
    <div
      className="flex flex-col items-center gap-1 py-3 px-2 rounded-xl"
      style={{
        background: isMe ? 'var(--primary-soft)' : 'var(--dim)',
        border: isMe ? '1.5px solid var(--primary)' : '1.5px solid transparent'
      }}
    >
      <Avatar src={profile.photoURL} name={profile.displayName} size={48} />
      <div className="font-semibold text-xs truncate max-w-full">
        {profile.displayName}
      </div>
      {isMe && (
        <span
          className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full"
          style={{ background: 'var(--primary)', color: '#000' }}
        >
          {t('friends.leaderboard.you')}
        </span>
      )}
    </div>
  );
}

function CompareRow({ row }: { row: Row }) {
  const diff = row.mine - row.theirs;
  const mineBetter = row.higherWins ? diff > 0 : diff < 0;
  const tied = diff === 0;
  const fmt = row.format ?? ((n: number) => String(n));

  return (
    <div
      className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-1.5 px-2 rounded-lg"
      style={{ background: 'var(--dim)' }}
    >
      {/* Mine */}
      <div
        className="text-right font-display text-base"
        style={{
          color: tied
            ? 'var(--text-dim)'
            : mineBetter
            ? 'var(--primary)'
            : 'var(--text-faint)'
        }}
      >
        {mineBetter && <ArrowUp size={12} className="inline mb-1" />}
        {fmt(row.mine)}
      </div>

      {/* Label */}
      <div className="flex flex-col items-center text-[10px]">
        <span className="text-base leading-none">{row.emoji}</span>
        <span className="text-faint mt-0.5">{row.label}</span>
      </div>

      {/* Theirs */}
      <div
        className="text-left font-display text-base"
        style={{
          color: tied
            ? 'var(--text-dim)'
            : !mineBetter
            ? '#ef4444'
            : 'var(--text-faint)'
        }}
      >
        {fmt(row.theirs)}
        {!mineBetter && !tied && <ArrowDown size={12} className="inline mb-1 ml-0.5" />}
        {tied && <Equal size={12} className="inline mb-1 ml-1 opacity-60" />}
      </div>
    </div>
  );
}
