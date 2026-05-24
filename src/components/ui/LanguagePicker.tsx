import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { SUPPORTED_LANGUAGES, setLanguage, type LangCode } from '@/lib/i18n';

interface Props {
  open: boolean;
  onSelect: (code: LangCode) => void;
  showContinue?: boolean;
}

export function LanguagePicker({ open, onSelect, showContinue = false }: Props) {
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language?.split('-')[0] ?? 'en') as LangCode;

  function handlePick(code: LangCode) {
    setLanguage(code);
    if (!showContinue) {
      onSelect(code);
    }
  }

  function handleContinue() {
    onSelect(currentLang);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-md card p-6 rounded-t-3xl sm:rounded-3xl"
            style={{ background: 'var(--card)' }}
          >
            <div className="text-center mb-6">
              <div className="text-5xl mb-3">🌍</div>
              <h2 className="font-display text-2xl tracking-wide mb-1">
                {t('language.picker.title')}
              </h2>
              <p className="text-sm text-dim">{t('language.picker.subtitle')}</p>
            </div>

            <div className="space-y-2">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const selected = currentLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => handlePick(lang.code as LangCode)}
                    className="w-full flex items-center gap-4 p-4 rounded-xl active:scale-[0.98] transition-transform"
                    style={{
                      background: selected ? 'var(--primary-soft)' : 'var(--dim)',
                      border: `1.5px solid ${selected ? 'var(--primary)' : 'var(--border)'}`
                    }}
                  >
                    <span className="text-3xl">{lang.flag}</span>
                    <div className="flex-1 text-left">
                      <div className="font-bold text-base">{lang.native}</div>
                      <div className="text-xs text-faint">{lang.label}</div>
                    </div>
                    {selected && <Check size={20} className="text-primary" />}
                  </button>
                );
              })}
            </div>

            {showContinue && (
              <button
                onClick={handleContinue}
                className="mt-6 w-full py-3.5 rounded-xl font-bold active:scale-[0.98] transition-transform"
                style={{ background: 'var(--primary)', color: '#000' }}
              >
                {t('language.picker.continue')}
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
