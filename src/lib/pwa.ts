import { registerSW } from 'virtual:pwa-register';

// ─────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: ReadonlyArray<string>;
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// ─────────────────────────────────────────
// INTERNAL STATE
// ─────────────────────────────────────────

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let updateFn: ((reload?: boolean) => Promise<void>) | null = null;
let initialized = false;

type InstallListener = (available: boolean) => void;
type UpdateListener = (apply: () => void) => void;

const installListeners = new Set<InstallListener>();
const updateListeners = new Set<UpdateListener>();

// ─────────────────────────────────────────
// PUBLIC API
// ─────────────────────────────────────────

export function initPWA() {
  if (initialized) return;
  initialized = true;

  // ── Install prompt capture ──
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    installListeners.forEach((cb) => cb(true));
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installListeners.forEach((cb) => cb(false));
  });

  // ── Service Worker registration ──
  if (import.meta.env.PROD) {
    updateFn = registerSW({
      onNeedRefresh() {
        const apply = async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg?.waiting) {
            // Reload only after new SW has taken control — avoids the
            // "30 refreshes" symptom where reload races ahead of activation.
            navigator.serviceWorker.addEventListener(
              'controllerchange',
              () => window.location.reload(),
              { once: true }
            );
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          } else {
            updateFn?.(true);
          }
        };
        updateListeners.forEach((cb) => cb(apply));
      },
      onOfflineReady() {
        console.log('[PWA] App ready for offline use');
      },
      onRegisterError(err) {
        console.warn('[PWA] SW registration failed:', err);
      }
    });
  }
}

/** Whether the browser has fired beforeinstallprompt (i.e. installable) */
export function isInstallable(): boolean {
  return deferredPrompt !== null;
}

/** Whether the app is currently running as an installed PWA */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // iOS Safari
    // @ts-expect-error - non-standard
    window.navigator.standalone === true
  );
}

/** iOS Safari can't programmatically install — show share-menu hint instead */
export function isIosSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  return isIos && isSafari;
}

/** Trigger the native install prompt (Chrome / Edge / Android) */
export async function triggerInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) return 'unavailable';
  try {
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    installListeners.forEach((cb) => cb(false));
    return choice.outcome;
  } catch {
    return 'unavailable';
  }
}

/** Subscribe to install-availability changes */
export function onInstallAvailable(cb: InstallListener): () => void {
  installListeners.add(cb);
  // Fire current state immediately
  cb(deferredPrompt !== null);
  return () => installListeners.delete(cb);
}

/** Subscribe to "update available" events (passed the apply function) */
export function onUpdateAvailable(cb: UpdateListener): () => void {
  updateListeners.add(cb);
  return () => updateListeners.delete(cb);
}
