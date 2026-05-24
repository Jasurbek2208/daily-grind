import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
  onPick: (prompt: string) => void;
}

const PROMPT_EMOJIS: { id: 'log' | 'progress' | 'food' | 'form' | 'advice'; emoji: string }[] = [
  { id: 'log',      emoji: '💪' },
  { id: 'progress', emoji: '📊' },
  { id: 'food',     emoji: '🍳' },
  { id: 'form',     emoji: '🧠' },
  { id: 'advice',   emoji: '🎯' }
];

export function SuggestedPrompts({ onPick }: Props) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="text-center py-4">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
            boxShadow: '0 8px 24px rgba(139, 92, 246, 0.35)'
          }}
        >
          <Sparkles size={28} className="text-white" strokeWidth={2.5} />
        </motion.div>
        <h2 className="font-display text-2xl tracking-wide mb-1">{t('coach.title')}</h2>
        <p className="text-xs" style={{ color: 'var(--text-faint)' }}>
          {t('coach.placeholder')}
        </p>
      </div>

      <div className="space-y-2">
        <div className="section-label mb-2">💡 {t('coach.suggestions.title')}</div>
        {PROMPT_EMOJIS.map((p, i) => {
          const title = t(`coach.suggestions.prompts.${p.id}`);
          return (
            <motion.button
              key={p.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => onPick(title)}
              className="w-full text-left flex items-center gap-3 p-3 rounded-xl active:scale-[0.98] transition-transform"
              style={{
                background: 'var(--card)',
                border: '1.5px solid var(--border)'
              }}
            >
              <span className="text-xl shrink-0">{p.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{title}</div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
