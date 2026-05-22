import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface Props {
  onPick: (prompt: string) => void;
}

const PROMPTS = [
  {
    emoji: '💪',
    title: '20 ta otjimaniya qildim',
    desc: 'Mashqlarni tezda qo\'shing'
  },
  {
    emoji: '📊',
    title: 'Bugungi natijam qanday?',
    desc: 'Statistikani so\'rang'
  },
  {
    emoji: '🍳',
    title: '2 ta tuxum yedim',
    desc: 'Ovqatni log qiling'
  },
  {
    emoji: '🧠',
    title: 'Push-up texnikasini tushuntiring',
    desc: 'To\'g\'ri shakl haqida so\'rang'
  },
  {
    emoji: '🎯',
    title: 'Maqsadimga qanday yetaman?',
    desc: 'Maslahat so\'rang'
  }
];

export function SuggestedPrompts({ onPick }: Props) {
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
        <h2 className="font-display text-2xl tracking-wide mb-1">AI Murabbiy</h2>
        <p className="text-xs" style={{ color: 'var(--text-faint)' }}>
          O'zbek tilida so'rang yoki tezda log qiling
        </p>
      </div>

      <div className="space-y-2">
        <div className="section-label mb-2">💡 Quyidagilardan birini sinab ko'ring</div>
        {PROMPTS.map((p, i) => (
          <motion.button
            key={p.title}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onPick(p.title)}
            className="w-full text-left flex items-center gap-3 p-3 rounded-xl active:scale-[0.98] transition-transform"
            style={{
              background: 'var(--card)',
              border: '1.5px solid var(--border)'
            }}
          >
            <span className="text-xl shrink-0">{p.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">{p.title}</div>
              <div className="text-[10px] text-faint mt-0.5">{p.desc}</div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
