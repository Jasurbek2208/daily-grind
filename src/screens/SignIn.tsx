import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';

export function SignIn() {
  const { t } = useTranslation();
  const signIn = useAuthStore((s) => s.signInWithGoogle);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const theme = useUIStore((s) => s.resolvedTheme);
  const setTheme = useUIStore((s) => s.setTheme);

  const features = [
    { emoji: '💪', text: t('auth.features.exercises') },
    { emoji: '📊', text: t('auth.features.stats') },
    { emoji: '🥩', text: t('auth.features.protein') },
    { emoji: '👥', text: t('auth.features.friends') },
    { emoji: '🤖', text: t('auth.features.ai') },
    { emoji: '🔔', text: t('auth.features.reminders') }
  ];

  return (
    <div className="min-h-screen bg-app flex flex-col">
      <div className="flex justify-end p-4">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-10 h-10 rounded-full text-lg flex items-center justify-center"
          style={{ background: 'var(--card)', border: '1.5px solid var(--border)' }}
          aria-label={t('common.themeToggle')}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 pb-12">
        <div className="w-full max-w-sm">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center mb-10"
          >
            <div className="font-display text-6xl tracking-wider leading-none">
              DAILY
            </div>
            <div className="font-display text-6xl tracking-wider leading-none text-primary">
              GRIND
            </div>
            <p className="text-dim text-sm mt-3 leading-relaxed">
              {t('auth.tagline2')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="card p-5 mb-6"
          >
            <div className="section-label mb-3 flex items-center gap-1.5">
              <Sparkles size={12} /> {t('auth.features.title')}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {features.map((f, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <span className="text-base">{f.emoji}</span>
                  <span style={{ color: 'var(--text-dim)' }}>{f.text}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <Button
              size="lg"
              fullWidth
              loading={loading}
              onClick={() => signIn().catch(() => {})}
              leftIcon={<GoogleIcon />}
            >
              {t('auth.signIn')}
            </Button>

            {error && (
              <div
                className="mt-3 text-xs text-center px-3 py-2 rounded-lg"
                style={{ background: '#ef444422', color: '#ef4444' }}
              >
                {error}
              </div>
            )}

            <p className="text-xs text-center mt-4 leading-relaxed text-faint">
              {t('auth.dataSecure')}
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC04" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}
