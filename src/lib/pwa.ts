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

export type UpdateStage =
  | 'idle'
  | 'downloading'
  | 'installing'
  | 'finalizing'
  | 'ready'
  | 'reloading';

export interface UpdateProgress {
  stage: UpdateStage;
  /** 0–100 */
  percent: number;
}

// ─────────────────────────────────────────
// INTERNAL STATE
// ─────────────────────────────────────────

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let updateFn: ((reload?: boolean) => Promise<void>) | null = null;
let initialized = false;
let updateInFlight = false;
let lastProgress: UpdateProgress = { stage: 'idle', percent: 0 };

type InstallListener = (available: boolean) => void;
type UpdateListener = (apply: () => Promise<void>) => void;
type ProgressListener = (progress: UpdateProgress) => void;

const installListeners = new Set<InstallListener>();
const updateListeners = new Set<UpdateListener>();
const progressListeners = new Set<ProgressListener>();

function emitProgress(stage: UpdateStage, percent: number) {
  // Never let percent move backwards within a single update cycle (except on reset).
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  if (stage !== 'idle' && clamped < lastProgress.percent) {
    lastProgress = { stage, percent: lastProgress.percent };
  } else {
    lastProgress = { stage, percent: clamped };
  }
  progressListeners.forEach((cb) => cb(lastProgress));
}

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
        const apply = createApplyUpdate();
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

// ─────────────────────────────────────────
// UPDATE FLOW
// ─────────────────────────────────────────

/**
 * Builds the apply-update function with a guided, Play-Store-style progression:
 *
 *   downloading → installing → finalizing → ready → reloading
 *
 * Real SW activation gives us only a handful of discrete events
 * (`statechange`, `controllerchange`), so we drive a synthetic percentage
 * forward alongside them and snap to the next milestone whenever a real
 * event fires. A hard fallback timer guarantees the reload happens even if
 * `controllerchange` is never delivered (some browsers swallow it under
 * certain SW lifecycle edge cases).
 */
function createApplyUpdate(): () => Promise<void> {
  return async () => {
    if (updateInFlight) return;
    updateInFlight = true;

    let reg: ServiceWorkerRegistration | undefined;
    try {
      reg = await navigator.serviceWorker.getRegistration();
    } catch {
      reg = undefined;
    }

    // ── Stage 1: downloading ── (5 → 35)
    emitProgress('downloading', 5);
    const tickers: number[] = [];
    const tick = (until: number, stage: UpdateStage, stepMs = 120) => {
      const id = window.setInterval(() => {
        const next = Math.min(lastProgress.percent + 1 + Math.random() * 2, until);
        emitProgress(stage, next);
        if (next >= until) {
          window.clearInterval(id);
        }
      }, stepMs);
      tickers.push(id);
      return id;
    };
    const stopTickers = () => {
      tickers.forEach((id) => window.clearInterval(id));
      tickers.length = 0;
    };

    tick(35, 'downloading');

    // Hard fallback — if nothing else fires within 8s, force the reload
    // so the user is never stuck on the progress bar.
    const fallback = window.setTimeout(() => {
      stopTickers();
      emitProgress('ready', 100);
      window.setTimeout(() => {
        emitProgress('reloading', 100);
        window.location.reload();
      }, 500);
    }, 8000);

    const finishAndReload = () => {
      window.clearTimeout(fallback);
      stopTickers();
      emitProgress('finalizing', 95);
      window.setTimeout(() => {
        emitProgress('ready', 100);
        window.setTimeout(() => {
          emitProgress('reloading', 100);
          window.location.reload();
        }, 450);
      }, 250);
    };

    // When the new SW takes control, we are guaranteed safe to reload.
    navigator.serviceWorker.addEventListener('controllerchange', finishAndReload, {
      once: true
    });

    // Locate the new worker — usually `waiting`, but sometimes still `installing`.
    const newWorker = reg?.waiting ?? reg?.installing ?? null;

    if (!newWorker) {
      // No discoverable worker — fall back to the registerSW updater.
      stopTickers();
      tick(70, 'installing');
      try {
        await updateFn?.(false);
      } catch {
        /* ignore, fallback timer will reload */
      }
      // Give the SW a beat to swap; if controllerchange doesn't fire,
      // the fallback timer will finish the job.
      return;
    }

    // If still installing, wait for it to reach `installed` before skipping.
    if (newWorker.state === 'installing') {
      await new Promise<void>((resolve) => {
        const handler = () => {
          if (newWorker.state === 'installed' || newWorker.state === 'activated') {
            newWorker.removeEventListener('statechange', handler);
            resolve();
          }
        };
        newWorker.addEventListener('statechange', handler);
      });
    }

    // ── Stage 2: installing ── (35 → 75)
    stopTickers();
    emitProgress('installing', 40);
    tick(75, 'installing');

    // Tell the waiting worker to activate. Re-fetch the registration in case
    // the worker reference has shifted (e.g. transitioned to waiting between
    // the two awaits above).
    try {
      const fresh = await navigator.serviceWorker.getRegistration();
      const target = fresh?.waiting ?? newWorker;
      target.postMessage({ type: 'SKIP_WAITING' });
    } catch {
      newWorker.postMessage({ type: 'SKIP_WAITING' });
    }

    // Watch for activation; once activated, advance to finalizing.
    if (newWorker.state !== 'activated') {
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'activated') {
          stopTickers();
          emitProgress('finalizing', 88);
          tick(94, 'finalizing', 90);
        }
      });
    }

    // `controllerchange` (registered above) will call finishAndReload().
    // If it never arrives the fallback timer will.
  };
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

/** Subscribe to update-progress changes (stage + percent) */
export function onUpdateProgress(cb: ProgressListener): () => void {
  progressListeners.add(cb);
  cb(lastProgress);
  return () => progressListeners.delete(cb);
}

// ─────────────────────────────────────────
// BACKGROUND SYNC + PERIODIC SYNC
// ─────────────────────────────────────────

type SyncRegistration = ServiceWorkerRegistration & {
  sync?: { register: (tag: string) => Promise<void> };
  periodicSync?: {
    register: (tag: string, opts: { minInterval: number }) => Promise<void>;
    getTags: () => Promise<string[]>;
  };
};

/**
 * Register a one-shot Background Sync. Used to defer uploads (e.g. workout
 * logs, meal entries) when the user is offline — the SW retries once the
 * device is online again. No-op on browsers without the API.
 */
export async function requestBackgroundSync(tag: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
  try {
    const reg = (await navigator.serviceWorker.ready) as SyncRegistration;
    if (!reg.sync) return false;
    await reg.sync.register(tag);
    return true;
  } catch (err) {
    console.warn('[PWA] Background sync registration failed:', err);
    return false;
  }
}

/**
 * Register a Periodic Background Sync (Chromium-only, requires permission).
 * Used to refresh streak / leaderboard data in the background so launches
 * are instant even when offline. `minInterval` is in milliseconds.
 */
export async function requestPeriodicSync(
  tag: string,
  minIntervalMs = 24 * 60 * 60 * 1000
): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
  try {
    // @ts-expect-error - permissions.query for periodic-background-sync is not in lib.dom yet
    const status = await navigator.permissions.query({ name: 'periodic-background-sync' });
    if (status.state !== 'granted') return false;
    const reg = (await navigator.serviceWorker.ready) as SyncRegistration;
    if (!reg.periodicSync) return false;
    const tags = await reg.periodicSync.getTags();
    if (tags.includes(tag)) return true;
    await reg.periodicSync.register(tag, { minInterval: minIntervalMs });
    return true;
  } catch (err) {
    console.warn('[PWA] Periodic sync registration failed:', err);
    return false;
  }
}
