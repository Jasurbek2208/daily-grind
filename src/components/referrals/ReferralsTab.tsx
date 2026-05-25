import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Copy,
  Check,
  Share2,
  Sparkles,
  Gift,
  Users,
  Coins
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '@/store/userStore';
import { useUIStore } from '@/store/uiStore';
import { useReferrals } from '@/hooks/useReferrals';
import { useFriends } from '@/hooks/useFriends';
import {
  buildReferralLink,
  ensureReferralCode,
  REFERRER_REWARD,
  REFERRED_REWARD
} from '@/lib/referrals';
import { Spinner } from '@/components/ui/Spinner';
import { ReferralCard } from './ReferralCard';

interface Props {
  myUid: string | null;
  onOpenProfile?: (uid: string) => void;
}

export function ReferralsTab({ myUid, onOpenProfile }: Props) {
  const { t } = useTranslation();
  const myProfile = useUserStore((s) => s.profile);
  const pushToast = useUIStore((s) => s.pushToast);

  const referrals = useReferrals(myUid);
  const friends = useFriends(myUid);

  const [code, setCode] = useState<string | null>(myProfile?.referralCode ?? null);
  const [generating, setGenerating] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);

  // Auto-generate referral code on first view if missing.
  useEffect(() => {
    if (!myProfile) return;
    if (myProfile.referralCode) {
      setCode(myProfile.referralCode);
      setCodeError(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setGenerating(true);
        setCodeError(false);
        const c = await ensureReferralCode(myProfile);
        if (!cancelled) setCode(c);
      } catch (err) {
        console.error('ensureReferralCode failed', err);
        if (!cancelled) setCodeError(true);
      } finally {
        if (!cancelled) setGenerating(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [myProfile]);

  const link = code ? buildReferralLink(code) : '';
  const points = myProfile?.points ?? 0;
  const friendIds = useMemo(
    () => new Set(friends.accepted.map((f) => f.id)),
    [friends.accepted]
  );

  async function copy(value: string, kind: 'code' | 'link') {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      pushToast({ message: t('common.copied'), type: 'success' });
      setTimeout(() => setCopied(null), 1500);
    } catch {
      pushToast({ message: t('common.error'), type: 'error' });
    }
  }

  async function share() {
    if (!link) return;
    const title = t('referrals.share.title');
    const text = t('referrals.share.text', { reward: REFERRED_REWARD });
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title, text, url: link });
        return;
      } catch {
        /* user cancelled — fall through */
      }
    }
    copy(link, 'link');
  }

  return (
    <div className="space-y-4">
      {/* ─── Points balance card ─── */}
      <div
        className="card p-5 relative overflow-hidden"
        style={{
          background:
            'linear-gradient(135deg, var(--primary-soft), var(--card))',
          border: '1.5px solid var(--primary)'
        }}
      >
        <div className="absolute -top-6 -right-6 text-7xl opacity-15">✨</div>
        <div className="section-label mb-1 flex items-center gap-1.5">
          <Coins size={12} /> {t('referrals.points.label')}
        </div>
        <div className="font-display text-4xl text-primary leading-none mb-1">
          {points.toLocaleString()}
        </div>
        <div className="text-xs text-faint">
          {t('referrals.points.hint')}
        </div>
      </div>

      {/* ─── How it works ─── */}
      <div className="card p-4">
        <div className="section-label mb-3">🎁 {t('referrals.how.title')}</div>
        <div className="space-y-2.5">
          <div className="flex items-start gap-3">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
              style={{ background: 'var(--primary)', color: '#000' }}
            >
              1
            </div>
            <div className="text-xs leading-relaxed text-dim">
              {t('referrals.how.step1')}
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
              style={{ background: 'var(--primary)', color: '#000' }}
            >
              2
            </div>
            <div className="text-xs leading-relaxed text-dim">
              {t('referrals.how.step2', { reward: REFERRED_REWARD })}
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
              style={{ background: 'var(--primary)', color: '#000' }}
            >
              3
            </div>
            <div className="text-xs leading-relaxed text-dim">
              {t('referrals.how.step3', { reward: REFERRER_REWARD })}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Code + share ─── */}
      <div className="card p-4 space-y-3">
        <div className="section-label flex items-center gap-1.5">
          <Gift size={12} /> {t('referrals.code.label')}
        </div>

        {codeError ? (
          <div
            className="text-center py-5 px-3 rounded-xl text-xs"
            style={{ background: '#ef444422', color: '#ef4444' }}
          >
            {t('referrals.code.error')}
          </div>
        ) : generating || !code ? (
          <div className="flex items-center justify-center py-6">
            <Spinner />
          </div>
        ) : (
          <>
            <div
              className="rounded-xl p-3 flex items-center gap-3"
              style={{ background: 'var(--dim)' }}
            >
              <div className="flex-1 min-w-0">
                <div className="text-[10px] text-faint mb-0.5">
                  {t('referrals.code.short')}
                </div>
                <div className="font-mono font-bold text-lg tracking-widest truncate">
                  {code}
                </div>
              </div>
              <button
                onClick={() => copy(code, 'code')}
                className="w-10 h-10 rounded-lg flex items-center justify-center active:scale-90"
                style={{
                  background: copied === 'code' ? 'var(--primary)' : 'var(--card-elev)',
                  color: copied === 'code' ? '#000' : 'var(--text-faint)'
                }}
                aria-label={t('common.copy')}
              >
                {copied === 'code' ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>

            <div
              className="rounded-xl p-3 flex items-center gap-3"
              style={{ background: 'var(--dim)' }}
            >
              <div className="flex-1 min-w-0">
                <div className="text-[10px] text-faint mb-0.5">
                  {t('referrals.code.link')}
                </div>
                <div className="font-mono text-xs truncate">{link}</div>
              </div>
              <button
                onClick={() => copy(link, 'link')}
                className="w-10 h-10 rounded-lg flex items-center justify-center active:scale-90"
                style={{
                  background: copied === 'link' ? 'var(--primary)' : 'var(--card-elev)',
                  color: copied === 'link' ? '#000' : 'var(--text-faint)'
                }}
                aria-label={t('common.copy')}
              >
                {copied === 'link' ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>

            <button
              onClick={share}
              className="w-full h-11 rounded-xl flex items-center justify-center gap-2 font-bold active:scale-[0.98]"
              style={{ background: 'var(--primary)', color: '#000' }}
            >
              <Share2 size={16} />
              {t('referrals.code.shareBtn')}
            </button>
          </>
        )}
      </div>

      {/* ─── Referred users list ─── */}
      <div className="card p-4">
        <div className="section-label mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Users size={12} />
            {t('referrals.list.title', { count: referrals.referrals.length })}
          </span>
          {referrals.referrals.length > 0 && (
            <span
              className="text-[10px] px-2 py-0.5 rounded-md font-bold flex items-center gap-1"
              style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <Sparkles size={10} />+
              {referrals.referrals.reduce((s, r) => s + r.referrerReward, 0)}
            </span>
          )}
        </div>

        {referrals.loading ? (
          <div className="flex justify-center py-6">
            <Spinner />
          </div>
        ) : referrals.referrals.length === 0 ? (
          <div
            className="text-center py-8 rounded-xl"
            style={{ background: 'var(--dim)', color: 'var(--text-faint)' }}
          >
            <div className="text-3xl mb-2">🪄</div>
            <div className="text-sm font-bold mb-1">
              {t('referrals.list.empty')}
            </div>
            <div className="text-xs px-6">
              {t('referrals.list.emptyHint')}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {referrals.referrals.map((r) => (
                <ReferralCard
                  key={r.id}
                  referral={r}
                  alreadyFriendIds={friendIds}
                  onOpen={onOpenProfile}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ─── Tiny footer pitch ─── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center text-[11px] text-faint px-4"
      >
        {t('referrals.footer')}
      </motion.div>
    </div>
  );
}
