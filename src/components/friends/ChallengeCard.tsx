import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Swords, Check, X, Crown, Clock, RefreshCw, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Challenge } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { Spinner } from '@/components/ui/Spinner';
import {
  acceptChallenge,
  cancelChallenge,
  computeChallengeProgress,
  declineChallenge,
  dismissChallenge,
  formatRemaining,
  msRemaining,
  updateMyProgress,
  CHALLENGE_METRICS
} from '@/lib/challenges';
import { useUIStore } from '@/store/uiStore';
import { useDateRange } from '@/hooks/useDateRange';
import { toDateKey } from '@/lib/dates';
import { formatNumber, clamp } from '@/lib/utils';

interface Props {
  challenge: Challenge;
  myUid: string;
}

export function ChallengeCard({ challenge, myUid }: Props) {
  const { t } = useTranslation();
  const pushToast = useUIStore((s) => s.pushToast);
  const [busy, setBusy] = useState<'accept' | 'decline' | 'cancel' | 'refresh' | 'dismiss' | null>(null);

  const isMyTurn = challenge.toUid === myUid && challenge.status === 'pending';
  const isMyOutgoing = challenge.fromUid === myUid && challenge.status === 'pending';
  const opponentUid = challenge.users.find((u) => u !== myUid)!;

  const myName = challenge.fromUid === myUid ? challenge.fromName : challenge.toName;
  const myPhoto = challenge.fromUid === myUid ? challenge.fromPhoto : challenge.toPhoto;
  const oppName = challenge.fromUid === myUid ? challenge.toName : challenge.fromName;
  const oppPhoto = challenge.fromUid === myUid ? challenge.toPhoto : challenge.fromPhoto;

  const myProgress = challenge.progress?.[myUid] ?? 0;
  const oppProgress = challenge.progress?.[opponentUid] ?? 0;

  const metricMeta = CHALLENGE_METRICS.find((m) => m.id === challenge.metric);
  const metricLabel = t(metricMeta?.tKey ?? 'challenges.metric.totalReps');
  const metricEmoji = metricMeta?.emoji ?? '💪';

  // Live tick for time remaining
  const [, setTick] = useState(0);
  useEffect(() => {
    if (challenge.status !== 'active') return;
    const id = setInterval(() => setTick((n) => n + 1), 30_000);
    return () => clearInterval(id);
  }, [challenge.status]);

  const remaining = challenge.status === 'active' ? msRemaining(challenge) : 0;

  // For ACTIVE challenges: load my own logs in the challenge window so we can
  // auto-compute and push my progress (only the current user can read their own logs).
  const range = useMemo(() => {
    if (challenge.status !== 'active' || !challenge.startsAt) return null;
    const start = toDateKey(new Date(challenge.startsAt));
    const end = toDateKey(new Date(challenge.endsAt ?? Date.now()));
    return { start, end };
  }, [challenge.status, challenge.startsAt, challenge.endsAt]);

  const dateRange = useDateRange(range ? myUid : null, range?.start ?? '', range?.end ?? '');

  const recomputedMine = useMemo(() => {
    if (!range) return null;
    return computeChallengeProgress(challenge, dateRange.logs);
  }, [range, challenge, dateRange.logs]);

  // Auto-sync my progress when it diverges from what's in the doc
  useEffect(() => {
    if (recomputedMine == null) return;
    if (recomputedMine === myProgress) return;
    updateMyProgress(challenge, myUid, recomputedMine).catch((err) =>
      console.warn('progress sync error', err)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recomputedMine]);

  async function accept() {
    setBusy('accept');
    try {
      await acceptChallenge(challenge);
      pushToast({ message: t('challenges.toast.accepted'), type: 'celebrate', emoji: '⚔️' });
    } catch {
      pushToast({ message: t('common.error'), type: 'error' });
      setBusy(null);
    }
  }

  async function decline() {
    setBusy('decline');
    try {
      await declineChallenge(challenge.id);
    } catch {
      setBusy(null);
    }
  }

  async function cancel() {
    setBusy('cancel');
    try {
      await cancelChallenge(challenge.id);
    } catch {
      setBusy(null);
    }
  }

  async function dismiss() {
    setBusy('dismiss');
    try {
      await dismissChallenge(challenge.id);
    } catch {
      setBusy(null);
    }
  }

  async function refreshNow() {
    if (recomputedMine == null) return;
    setBusy('refresh');
    try {
      await updateMyProgress(challenge, myUid, recomputedMine);
      pushToast({ message: t('challenges.toast.refreshed'), type: 'success' });
    } catch {
      pushToast({ message: t('common.error'), type: 'error' });
    } finally {
      setBusy(null);
    }
  }

  // ── PENDING (incoming) ─────────────────────────────
  if (isMyTurn) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="rounded-xl p-3 space-y-3"
        style={{ background: 'var(--dim)', border: '1.5px solid rgba(0, 229, 160, 0.35)' }}
      >
        <div className="flex items-center gap-3">
          <Avatar src={oppPhoto} name={oppName} size={42} />
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm truncate">{oppName}</div>
            <div className="text-[10px] text-faint">
              {t('challenges.summary', {
                metric: metricLabel,
                target: challenge.target || '∞',
                days: challenge.durationDays
              })}
            </div>
          </div>
          <div className="text-xl">{metricEmoji}</div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={accept}
            disabled={!!busy}
            className="flex-1 h-10 rounded-lg flex items-center justify-center gap-1.5 text-sm font-bold active:scale-95"
            style={{ background: 'var(--primary)', color: '#000' }}
          >
            {busy === 'accept' ? <Spinner size="sm" /> : <Check size={16} />}
            {t('challenges.accept')}
          </button>
          <button
            onClick={decline}
            disabled={!!busy}
            className="flex-1 h-10 rounded-lg flex items-center justify-center gap-1.5 text-sm font-bold active:scale-95"
            style={{
              background: 'var(--card-elev)',
              color: 'var(--text-faint)',
              border: '1.5px solid var(--border)'
            }}
          >
            {busy === 'decline' ? <Spinner size="sm" /> : <X size={16} />}
            {t('challenges.decline')}
          </button>
        </div>
      </motion.div>
    );
  }

  // ── PENDING (outgoing) ─────────────────────────────
  if (isMyOutgoing) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: 20 }}
        className="flex items-center gap-3 p-3 rounded-xl"
        style={{ background: 'var(--dim)' }}
      >
        <Avatar src={oppPhoto} name={oppName} size={40} />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold truncate">{oppName}</div>
          <div className="text-[10px] text-faint">
            ⏳ {t('challenges.awaitingAccept')} · {metricEmoji} {challenge.target || '∞'}
          </div>
        </div>
        <button
          onClick={cancel}
          disabled={!!busy}
          className="px-3 h-9 rounded-lg text-xs font-bold active:scale-95"
          style={{
            background: 'var(--card-elev)',
            color: 'var(--text-faint)',
            border: '1.5px solid var(--border)'
          }}
        >
          {busy === 'cancel' ? '...' : t('common.cancel')}
        </button>
      </motion.div>
    );
  }

  // ── ACTIVE ─────────────────────────────────────────
  if (challenge.status === 'active') {
    const target = challenge.target > 0 ? challenge.target : Math.max(myProgress, oppProgress, 100);
    const myPct = clamp((myProgress / target) * 100, 0, 100);
    const oppPct = clamp((oppProgress / target) * 100, 0, 100);
    const winning = myProgress > oppProgress;
    const tied = myProgress === oppProgress;

    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="rounded-2xl p-4 space-y-3"
        style={{
          background: 'linear-gradient(135deg, var(--card), var(--primary-soft))',
          border: '1.5px solid var(--primary)'
        }}
      >
        <div className="flex items-center gap-2 text-xs">
          <Swords size={14} className="text-primary" />
          <span className="font-bold">
            {metricEmoji} {metricLabel}
            {challenge.target > 0 && (
              <>
                {' · '}
                {t('challenges.activeHeader', { target: formatNumber(challenge.target) })}
              </>
            )}
          </span>
          <span
            className="ml-auto flex items-center gap-1 text-faint"
            style={{ color: remaining < 60 * 60 * 1000 ? '#ef4444' : 'var(--text-faint)' }}
          >
            <Clock size={11} /> {formatRemaining(remaining)}
          </span>
        </div>

        {/* My row */}
        <ProgressRow
          name={myName + ' ' + t('friends.compare.youSuffix')}
          photo={myPhoto}
          value={myProgress}
          target={target}
          pct={myPct}
          color={tied ? 'var(--primary)' : winning ? 'var(--primary)' : '#94a3b8'}
          highlight
        />
        <ProgressRow
          name={oppName}
          photo={oppPhoto}
          value={oppProgress}
          target={target}
          pct={oppPct}
          color={!winning && !tied ? '#ef4444' : '#94a3b8'}
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="text-[10px] text-faint">
            {tied
              ? t('challenges.status.tied')
              : winning
              ? t('challenges.status.leading', { by: formatNumber(myProgress - oppProgress) })
              : t('challenges.status.behind', { by: formatNumber(oppProgress - myProgress) })}
          </div>
          <button
            onClick={refreshNow}
            disabled={busy === 'refresh' || dateRange.loading}
            className="flex items-center gap-1 px-2.5 h-8 rounded-lg text-[11px] font-bold active:scale-95"
            style={{ background: 'var(--card-elev)', color: 'var(--text-dim)' }}
          >
            {busy === 'refresh' ? (
              <Spinner size="sm" />
            ) : (
              <RefreshCw size={11} />
            )}
            {t('challenges.refresh')}
          </button>
        </div>
      </motion.div>
    );
  }

  // ── COMPLETED ─────────────────────────────────────
  if (challenge.status === 'completed') {
    const won = challenge.winnerUid === myUid;
    const tied = challenge.winnerUid == null;
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl p-3 flex items-center gap-3"
        style={{
          background: won ? 'linear-gradient(135deg, #fbbf24, #f59e0b)' : 'var(--dim)',
          color: won ? '#000' : 'var(--text)'
        }}
      >
        <div className="text-3xl">{won ? '👑' : tied ? '🤝' : '💪'}</div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-sm">
            {won
              ? t('challenges.outcome.won', { name: oppName })
              : tied
              ? t('challenges.outcome.tied', { name: oppName })
              : t('challenges.outcome.lost', { name: oppName })}
          </div>
          <div className="text-[10px] opacity-75 mt-0.5">
            {metricEmoji} {formatNumber(myProgress)} vs {formatNumber(oppProgress)}
          </div>
        </div>
        <button
          onClick={dismiss}
          disabled={!!busy}
          className="w-9 h-9 rounded-lg flex items-center justify-center active:scale-90"
          style={{ background: won ? 'rgba(0,0,0,0.15)' : 'var(--card-elev)' }}
          aria-label={t('common.delete')}
        >
          {busy === 'dismiss' ? <Spinner size="sm" /> : <Trash2 size={14} />}
        </button>
      </motion.div>
    );
  }

  // ── DECLINED ─────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-3 p-3 rounded-xl text-sm"
      style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
    >
      <Avatar src={oppPhoto} name={oppName} size={36} />
      <div className="flex-1 min-w-0">
        <div className="truncate">{t('challenges.outcome.declined', { name: oppName })}</div>
      </div>
      <button
        onClick={dismiss}
        disabled={!!busy}
        className="w-9 h-9 rounded-lg flex items-center justify-center active:scale-90"
        style={{ background: 'var(--card-elev)' }}
      >
        {busy === 'dismiss' ? <Spinner size="sm" /> : <Trash2 size={14} />}
      </button>
    </motion.div>
  );
}

interface ProgressRowProps {
  name: string;
  photo: string | null;
  value: number;
  target: number;
  pct: number;
  color: string;
  highlight?: boolean;
}

function ProgressRow({ name, photo, value, target, pct, color, highlight }: ProgressRowProps) {
  return (
    <div
      className="flex items-center gap-2"
      style={{ opacity: highlight ? 1 : 0.96 }}
    >
      <Avatar src={photo} name={name} size={28} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className="font-semibold truncate">{name}</span>
          <span className="text-faint">
            {formatNumber(value)}
            {target > 0 && <span> / {formatNumber(target)}</span>}
          </span>
        </div>
        <div
          className="relative h-2 rounded-full overflow-hidden"
          style={{ background: 'var(--card-elev)' }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ background: color }}
          />
        </div>
      </div>
      {pct >= 100 && <Crown size={14} className="text-amber-400" />}
    </div>
  );
}
