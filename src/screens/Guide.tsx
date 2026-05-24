import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { EXERCISES, getExerciseName, getExerciseMuscles, getExerciseFormTips, getExerciseUnit } from '@/config/exercises';

type SectionId = 'what' | 'schedule' | 'form' | 'exercises' | 'faq';

export function Guide() {
  const { t } = useTranslation();
  const [open, setOpen] = useState<SectionId | null>('what');

  const sections: { id: SectionId; title: string }[] = [
    { id: 'what',      title: `📱 ${t('guide.sections.what.title')}` },
    { id: 'schedule',  title: `📅 ${t('guide.sections.schedule.title')}` },
    { id: 'form',      title: `📐 ${t('guide.sections.form.title')}` },
    { id: 'exercises', title: `🏋️ ${t('guide.sections.exercises.title')}` },
    { id: 'faq',       title: `❓ ${t('guide.sections.faq.title')}` }
  ];

  return (
    <ScreenContainer
      title={t('guide.title')}
      subtitle={t('guide.subtitle')}
    >
      {/* Intro */}
      <div
        className="card p-5"
        style={{
          background: 'linear-gradient(135deg, #0a1a0e, #071510)',
          borderColor: 'var(--primary)'
        }}
      >
        <div className="font-display text-2xl text-primary tracking-wider mb-2">
          DAILY GRIND
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-dim)' }}>
          {t('guide.sections.what.content')}
        </p>
      </div>

      {sections.map((s) => (
        <Accordion
          key={s.id}
          title={s.title}
          open={open === s.id}
          onToggle={() => setOpen(open === s.id ? null : s.id)}
        >
          {renderSection(s.id, t)}
        </Accordion>
      ))}
    </ScreenContainer>
  );
}

function Accordion({
  title,
  open,
  onToggle,
  children
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="card overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <span className="font-bold text-sm">{title}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={18} className="text-faint" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 text-sm leading-relaxed" style={{ color: 'var(--text-dim)' }}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function renderSection(id: SectionId, t: ReturnType<typeof useTranslation>['t']) {
  if (id === 'what') {
    return <div>{t('guide.sections.what.content')}</div>;
  }

  if (id === 'schedule') {
    return <div>{t('guide.sections.schedule.content')}</div>;
  }

  if (id === 'form') {
    return <div>{t('guide.sections.form.content')}</div>;
  }

  if (id === 'exercises') {
    return (
      <div className="space-y-3">
        {EXERCISES.map((ex) => (
          <div
            key={ex.id}
            className="rounded-xl p-3"
            style={{ background: 'var(--dim)', borderLeft: `3px solid ${ex.color}` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{ex.emoji}</span>
              <div>
                <div className="font-bold text-sm" style={{ color: 'var(--text)' }}>
                  {getExerciseName(t, ex.id)}
                </div>
                <div className="text-[10px] text-faint">
                  {getExerciseMuscles(t, ex.id)} · {ex.target} {getExerciseUnit(t, ex)}/{t('common.perDay')}
                </div>
              </div>
            </div>
            <ul className="space-y-1 text-xs">
              {getExerciseFormTips(t, ex.id).map((tip, i) => (
                <li key={i} className="flex gap-2">
                  <span style={{ color: ex.color }}>•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  if (id === 'faq') {
    return <div>{t('guide.sections.faq.title')}</div>;
  }

  return null;
}
