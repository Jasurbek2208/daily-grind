import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import { Spinner } from './ui/Spinner';
import { SignIn } from '@/screens/SignIn';
import { OnboardingProfile } from '@/screens/OnboardingProfile';
import { LanguagePicker } from './ui/LanguagePicker';
import { hasChosenLanguage } from '@/lib/i18n';

interface Props {
  children: ReactNode;
}

/**
 * Routes the user to the right screen based on auth state:
 *  - No language chosen → LanguagePicker
 *  - Loading      → Spinner
 *  - Signed out   → SignIn screen
 *  - No profile   → OnboardingProfile screen
 *  - All set      → children (main app)
 */
export function AuthGate({ children }: Props) {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);

  const profile = useUserStore((s) => s.profile);
  const profileLoading = useUserStore((s) => s.loading);

  const [languageChosen, setLanguageChosen] = useState(hasChosenLanguage());

  // 0) Language picker — shown only before first language is chosen
  if (!languageChosen) {
    return (
      <div className="antialiased min-h-screen bg-app">
        <LanguagePicker
          open={true}
          onSelect={() => setLanguageChosen(true)}
          showContinue={true}
        />
      </div>
    );
  }

  // 1) Wait for Firebase Auth to initialize
  if (!initialized) {
    return <Spinner fullscreen label={t('common.loading')} />;
  }

  // 2) Not signed in
  if (!user) {
    return <SignIn />;
  }

  // 3) Profile being fetched
  if (profileLoading) {
    return <Spinner fullscreen label={t('common.loading')} />;
  }

  // 4) Signed in but no profile yet → onboarding
  if (!profile) {
    return <OnboardingProfile user={user} />;
  }

  // 5) Fully ready
  return <>{children}</>;
}
