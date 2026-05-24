import { AnimatePresence } from 'framer-motion';
import { Swords } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ChallengeCard } from './ChallengeCard';
import { Spinner } from '@/components/ui/Spinner';
import type { UseChallengesReturn } from '@/hooks/useChallenges';

interface Props {
  challenges: UseChallengesReturn;
  myUid: string;
}

export function ChallengesSection({ challenges, myUid }: Props) {
  const { t } = useTranslation();

  if (challenges.loading) {
    return (
      <div className="card p-6 flex justify-center">
        <Spinner />
      </div>
    );
  }

  const visible = [
    ...challenges.incoming,
    ...challenges.active,
    ...challenges.outgoing,
    ...challenges.completed
  ];

  if (visible.length === 0) {
    return (
      <div
        className="card p-5 text-center"
        style={{
          background: 'linear-gradient(135deg, var(--card), var(--primary-soft))'
        }}
      >
        <div className="text-3xl mb-2">⚔️</div>
        <div className="font-bold mb-1">{t('challenges.empty.title')}</div>
        <div className="text-xs leading-relaxed" style={{ color: 'var(--text-dim)' }}>
          {t('challenges.empty.hint')}
        </div>
      </div>
    );
  }

  return (
    <div className="card p-4">
      <div className="section-label mb-3 flex items-center gap-1.5">
        <Swords size={12} /> {t('challenges.section.title', { count: visible.length })}
      </div>
      <div className="space-y-2">
        <AnimatePresence>
          {visible.map((c) => (
            <ChallengeCard key={c.id} challenge={c} myUid={myUid} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
