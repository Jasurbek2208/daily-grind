import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import type { AchievementStatus } from '@/lib/achievements';
import { getAchievementTitle, getAchievementDescription } from '@/config/achievements';
import { getDateFnsLocale } from '@/lib/dates';

interface Props {
  status: AchievementStatus;
  index?: number;
}

export function AchievementCard({ status, index = 0 }: Props) {
  const { t } = useTranslation();
  const { def, unlocked, current, target, ratio } = status;
  const isUnlocked = !!unlocked;
  // Secret achievements stay masked (no title/desc/progress revealed) until earned
  const masked = !!def.secret && !isUnlocked;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.02, duration: 0.25 }}
      className="rounded-xl p-3 relative overflow-hidden"
      style={{
        background: isUnlocked
          ? 'linear-gradient(135deg, var(--card), var(--primary-soft))'
          : 'var(--dim)',
        border: isUnlocked
          ? '1.5px solid var(--primary)'
          : '1.5px solid var(--border)',
        opacity: isUnlocked ? 1 : 0.85
      }}
    >
      <div className="flex items-start gap-2.5">
        <div
          className="text-2xl shrink-0 leading-none mt-0.5 relative"
          style={{ filter: isUnlocked ? 'none' : 'grayscale(1)' }}
        >
          {masked ? '❓' : def.emoji}
          {!isUnlocked && (
            <div
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
              style={{ background: 'var(--card)' }}
            >
              <Lock size={9} style={{ color: 'var(--text-faint)' }} />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <div
              className="text-sm font-bold truncate"
              style={{
                color: isUnlocked ? 'var(--text)' : 'var(--text-dim)'
              }}
            >
              {masked ? t('achievement.secret.title') : getAchievementTitle(t, def.id)}
            </div>
            <div
              className="text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded-full"
              style={{
                background: isUnlocked ? 'var(--primary)' : 'var(--card-elev)',
                color: isUnlocked ? '#000' : 'var(--text-faint)'
              }}
            >
              +{def.xp} {t('common.xp')}
            </div>
          </div>

          <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-faint)' }}>
            {masked ? t('achievement.secret.desc') : getAchievementDescription(t, def.id)}
          </div>

          {/* Progress bar — hidden for masked secret achievements */}
          {masked ? null : !isUnlocked ? (
            <div className="mt-2">
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ background: 'var(--card-elev)' }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${ratio * 100}%` }}
                  transition={{ duration: 0.6, delay: index * 0.03 }}
                  className="h-full rounded-full"
                  style={{ background: 'var(--primary)' }}
                />
              </div>
              <div className="flex justify-between text-[10px] mt-1" style={{ color: 'var(--text-faint)' }}>
                <span>{current.toLocaleString()}</span>
                <span>{target.toLocaleString()}</span>
              </div>
            </div>
          ) : (
            unlocked?.unlockedAt && (
              <div className="text-[10px] mt-1.5 font-bold" style={{ color: 'var(--primary)' }}>
                ✓ {format(unlocked.unlockedAt, 'd MMM yyyy', { locale: getDateFnsLocale() })}
              </div>
            )
          )}
        </div>
      </div>
    </motion.div>
  );
}
