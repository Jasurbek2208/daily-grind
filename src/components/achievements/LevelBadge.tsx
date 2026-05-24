import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/lib/utils';

interface Props {
  level: number;
  xpInLevel: number;
  xpForNextLevel: number;
  levelProgress: number;
  totalXp: number;
  unlockedCount: number;
  totalCount: number;
}

export function LevelBadge({
  level,
  xpInLevel,
  xpForNextLevel,
  levelProgress,
  totalXp,
  unlockedCount,
  totalCount
}: Props) {
  const { t } = useTranslation();
  return (
    <Link
      to="/profile"
      className="card p-4 flex items-center gap-4 active:scale-[0.98] transition-transform"
      style={{
        background:
          'linear-gradient(135deg, var(--card), rgba(0, 229, 160, 0.06), rgba(139, 92, 246, 0.05))',
        borderColor: 'var(--primary)'
      }}
    >
      {/* Mini ring */}
      <div className="relative shrink-0" style={{ width: 56, height: 56 }}>
        <svg width="56" height="56" viewBox="0 0 56 56">
          <defs>
            <linearGradient id="miniXp" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00e5a0" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
          <circle cx="28" cy="28" r="22" fill="none" stroke="var(--dim)" strokeWidth="5" />
          <motion.circle
            cx="28" cy="28" r="22"
            fill="none"
            stroke="url(#miniXp)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 22}
            initial={{ strokeDashoffset: 2 * Math.PI * 22 }}
            animate={{ strokeDashoffset: 2 * Math.PI * 22 * (1 - levelProgress) }}
            transition={{ duration: 0.6 }}
            transform="rotate(-90 28 28)"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="font-display text-xl leading-none"
            style={{
              background: 'linear-gradient(135deg, #00e5a0, #8b5cf6)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent'
            }}
          >
            {level}
          </span>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-0.5">
          <span className="text-xs font-bold uppercase tracking-wider text-faint">
            {t('profile.level')} {level}
          </span>
          <span className="text-[10px] text-faint">
            · {formatNumber(totalXp)} {t('common.xp')}
          </span>
        </div>
        <div
          className="h-1.5 rounded-full overflow-hidden mb-1"
          style={{ background: 'var(--dim)' }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${levelProgress * 100}%` }}
            transition={{ duration: 0.8 }}
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #00e5a0, #8b5cf6)' }}
          />
        </div>
        <div className="text-[10px] text-faint flex items-center gap-1.5">
          <span>{xpInLevel} / {xpForNextLevel} {t('common.xp')}</span>
          <span>·</span>
          <span>🏆 {unlockedCount}/{totalCount}</span>
        </div>
      </div>

      <ChevronRight size={16} className="shrink-0 text-faint" />
    </Link>
  );
}
