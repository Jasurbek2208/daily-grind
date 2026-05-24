import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronLeft, Pencil, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '@/store/userStore';
import { useLayoutContext } from '@/components/layout/AppLayout';
import { ACHIEVEMENT_CATEGORIES, type AchievementCategory } from '@/config/achievements';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { XpProgressRing } from '@/components/achievements/XpProgressRing';
import { AchievementCard } from '@/components/achievements/AchievementCard';
import { EditProfileDialog } from '@/components/profile/EditProfileDialog';
import { useUIStore } from '@/store/uiStore';

export function Profile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const profile = useUserStore((s) => s.profile)!;
  const updateProfile = useUserStore((s) => s.update);
  const { achievements } = useLayoutContext();
  const pushToast = useUIStore((s) => s.pushToast);

  const [editOpen, setEditOpen] = useState(false);
  const [category, setCategory] = useState<AchievementCategory | 'all'>('all');
  const PAGE_SIZE = 8;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Reset pagination when switching category
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category]);

  const filtered = useMemo(() => {
    if (category === 'all') return achievements.statuses;
    return achievements.statuses.filter((s) => s.def.category === category);
  }, [achievements.statuses, category]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (a.unlocked && !b.unlocked) return -1;
      if (!a.unlocked && b.unlocked) return 1;
      if (a.unlocked && b.unlocked) {
        return (b.unlocked.unlockedAt ?? 0) - (a.unlocked.unlockedAt ?? 0);
      }
      return b.ratio - a.ratio;
    });
  }, [filtered]);

  const unlockedCount = achievements.unlocked.length;
  const totalCount = achievements.statuses.length;

  return (
    <div className="fixed inset-0 z-30 flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="shrink-0 pt-safe"
        style={{
          background: 'var(--card)',
          borderBottom: '1.5px solid var(--border)'
        }}
      >
        <div className="max-w-md mx-auto px-3 py-3 flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90"
            style={{ background: 'var(--dim)' }}
            aria-label={t('common.back')}
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <div className="font-display text-base leading-none">{t('profile.title')}</div>
            <div className="text-[10px] mt-0.5 text-faint">@{profile.handle}</div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEditOpen(true)}
            leftIcon={<Pencil size={14} />}
          >
            {t('profile.edit')}
          </Button>
        </div>
      </header>

      {/* Scroll content */}
      <div className="flex-1 overflow-y-auto pb-24">
        <div className="max-w-md mx-auto px-4 py-4 space-y-4">
          {/* Avatar + identity */}
          <div className="flex flex-col items-center text-center pt-2 pb-1">
            <Avatar
              src={profile.photoURL}
              name={profile.displayName}
              size={80}
              className="mb-3"
            />
            <div className="font-display text-2xl tracking-wide">{profile.displayName}</div>
            <div className="text-xs text-faint mt-0.5">{profile.email}</div>
          </div>

          {/* XP ring */}
          <div
            className="card p-5 flex flex-col items-center"
            style={{
              background:
                'linear-gradient(135deg, var(--card), rgba(0, 229, 160, 0.05), rgba(139, 92, 246, 0.05))'
            }}
          >
            <XpProgressRing
              level={achievements.level}
              xpInLevel={achievements.xpInLevel}
              xpForNextLevel={achievements.xpForNextLevel}
              levelProgress={achievements.levelProgress}
              totalXp={achievements.totalXp}
              size={170}
            />
            <div className="text-xs text-faint mt-3 text-center">
              {t('profile.nextLevel', { xp: achievements.xpForNextLevel - achievements.xpInLevel })}
            </div>
          </div>

          {/* Body stats */}
          <div className="grid grid-cols-3 gap-2">
            <StatTile label={t('profile.bodyStats.weight')}  value={`${profile.weight}`}  unit={t('common.kg')} />
            <StatTile label={t('profile.bodyStats.height')}  value={`${profile.height}`}  unit={t('common.cm')} />
            <StatTile label={t('profile.bodyStats.age')}     value={profile.age ? String(profile.age) : '—'} unit={t('onboarding.age').toLowerCase()} />
          </div>

          {/* Achievements section */}
          <div className="flex items-end justify-between pt-2">
            <div className="flex items-center gap-2">
              <Trophy size={18} className="text-primary" />
              <div className="section-label">{t('profile.achievements.title')}</div>
            </div>
            <div className="text-xs text-faint">
              <b style={{ color: 'var(--primary)' }}>{unlockedCount}</b> / {totalCount}
            </div>
          </div>

          {/* Category tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
            <CategoryChip
              active={category === 'all'}
              onClick={() => setCategory('all')}
              label={t('profile.achievements.categories.all')}
              emoji="🏆"
            />
            {ACHIEVEMENT_CATEGORIES.map((c) => (
              <CategoryChip
                key={c.id}
                active={category === c.id}
                onClick={() => setCategory(c.id)}
                label={t(`profile.achievements.categories.${c.id}`)}
                emoji={c.emoji}
              />
            ))}
          </div>

          {/* Achievement cards */}
          <div className="space-y-2">
            {sorted.slice(0, visibleCount).map((s, i) => (
              <AchievementCard key={s.def.id} status={s} index={i} />
            ))}
          </div>

          {visibleCount < sorted.length && (
            <button
              onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              className="w-full mt-1 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              style={{
                background: 'var(--card)',
                border: '1.5px solid var(--border)',
                color: 'var(--text)'
              }}
            >
              <ChevronDown size={16} />
              {t('profile.achievements.showMore', {
                count: Math.min(PAGE_SIZE, sorted.length - visibleCount)
              })}
            </button>
          )}
        </div>
      </div>

      {/* Edit profile dialog */}
      <EditProfileDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        profile={profile}
        onSave={async (updates) => {
          await updateProfile(updates);
          pushToast({ message: t('toast.saved'), type: 'success' });
        }}
      />
    </div>
  );
}

function StatTile({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="card p-3 text-center">
      <div className="text-[10px] text-faint uppercase tracking-wider mb-0.5">
        {label}
      </div>
      <div className="font-display text-2xl leading-none">{value}</div>
      <div className="text-[10px] text-faint mt-0.5">{unit}</div>
    </div>
  );
}

function CategoryChip({
  active,
  onClick,
  label,
  emoji
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  emoji: string;
}) {
  return (
    <button
      onClick={onClick}
      className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
      style={{
        background: active ? 'var(--primary)' : 'var(--dim)',
        color: active ? '#000' : 'var(--text-dim)',
        border: active ? 'none' : '1.5px solid var(--border)'
      }}
    >
      <span>{emoji}</span>
      {label}
    </button>
  );
}
