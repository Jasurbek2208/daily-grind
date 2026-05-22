import { type ReactNode } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import { Spinner } from './ui/Spinner';
import { SignIn } from '@/screens/SignIn';
import { OnboardingProfile } from '@/screens/OnboardingProfile';

interface Props {
  children: ReactNode;
}

/**
 * Routes the user to the right screen based on auth state:
 *  - Loading      → Spinner
 *  - Signed out   → SignIn screen
 *  - No profile   → OnboardingProfile screen
 *  - All set      → children (main app)
 */
export function AuthGate({ children }: Props) {
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);

  const profile = useUserStore((s) => s.profile);
  const profileLoading = useUserStore((s) => s.loading);

  // 1) Wait for Firebase Auth to initialize
  if (!initialized) {
    return <Spinner fullscreen label="Yuklanmoqda..." />;
  }

  // 2) Not signed in
  if (!user) {
    return <SignIn />;
  }

  // 3) Profile being fetched
  if (profileLoading) {
    return <Spinner fullscreen label="Profil yuklanmoqda..." />;
  }

  // 4) Signed in but no profile yet → onboarding
  if (!profile) {
    return <OnboardingProfile user={user} />;
  }

  // 5) Fully ready
  return <>{children}</>;
}
