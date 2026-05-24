import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function CoachFab() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 240, damping: 18, delay: 0.3 }}
      whileTap={{ scale: 0.92 }}
      onClick={() => navigate('/coach')}
      className="fixed z-30 bottom-24 right-4 w-14 h-14 rounded-2xl flex items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
        boxShadow: '0 8px 24px rgba(139, 92, 246, 0.45), 0 2px 6px rgba(0,0,0,0.2)'
      }}
      aria-label={t('coach.title')}
    >
      {/* Pulse ring */}
      <motion.div
        animate={{ scale: [1, 1.5], opacity: [0.4, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        className="absolute inset-0 rounded-2xl"
        style={{
          background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
          zIndex: -1
        }}
      />
      <Sparkles size={22} className="text-white" strokeWidth={2.4} />
    </motion.button>
  );
}
