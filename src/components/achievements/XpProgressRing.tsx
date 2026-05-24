import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/lib/utils';

interface Props {
  level: number;
  xpInLevel: number;
  xpForNextLevel: number;
  levelProgress: number;
  totalXp: number;
  size?: number;
}

export function XpProgressRing({
  level,
  xpInLevel,
  xpForNextLevel,
  levelProgress,
  totalXp,
  size = 160
}: Props) {
  const { t } = useTranslation();
  const radius = (size / 2) - 12;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - levelProgress);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="xpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00e5a0" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>

        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--dim)"
          strokeWidth="10"
        />

        {/* Progress ring */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#xpGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ filter: 'drop-shadow(0 0 6px rgba(0, 229, 160, 0.4))' }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-[10px] font-bold uppercase tracking-widest text-faint mb-0.5">
          {t('profile.level')}
        </div>
        <div
          className="font-display leading-none"
          style={{
            fontSize: size * 0.32,
            background: 'linear-gradient(135deg, #00e5a0, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent'
          }}
        >
          {level}
        </div>
        <div className="text-[10px] text-faint mt-1">
          {xpInLevel}/{xpForNextLevel} {t('common.xp')}
        </div>
        <div className="text-[9px] mt-0.5" style={{ color: 'var(--text-faint)' }}>
          {t('common.total')}: {formatNumber(totalXp)}
        </div>
      </div>
    </div>
  );
}
