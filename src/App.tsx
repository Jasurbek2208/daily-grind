import { BrowserRouter } from 'react-router-dom';
import { useAuthSync } from '@/hooks/useAuthSync';
import { useProfileSync } from '@/hooks/useProfileSync';
import { useThemeEffect } from '@/hooks/useTheme';
import { useOnlineStatusEffect } from '@/hooks/useOnlineStatus';
import { useReminderSchedule } from '@/hooks/useReminderSchedule';
import { AuthGate } from '@/components/AuthGate';
import { Toaster } from '@/components/ui/Toast';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { AppRoutes } from '@/router/AppRoutes';
import { InstallPrompt } from '@/components/pwa/InstallPrompt';
import { UpdatePrompt } from '@/components/pwa/UpdatePrompt';
import { IosInstallHint } from '@/components/pwa/IosInstallHint';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppRoot />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

function AppRoot() {
  // Global subscriptions
  useAuthSync();
  useProfileSync();
  useThemeEffect();
  useOnlineStatusEffect();
  useReminderSchedule();

  return (
    <>
      <AuthGate>
        <AppRoutes />
      </AuthGate>
      <Toaster />

      {/* PWA prompts (only rendered when applicable) */}
      <UpdatePrompt />
      <InstallPrompt />
      <IosInstallHint />
    </>
  );
}
