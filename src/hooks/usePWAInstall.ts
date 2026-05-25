import { useEffect, useState } from 'react';
import {
  isInstallable,
  isStandalone,
  isIosSafari,
  onInstallAvailable,
  onUpdateAvailable,
  onUpdateProgress,
  triggerInstall,
  type UpdateProgress,
  type UpdateStage
} from '@/lib/pwa';

interface UsePWAInstallReturn {
  /** Native install prompt is available */
  installable: boolean;
  /** Running as installed PWA */
  installed: boolean;
  /** iOS Safari (needs manual share-menu install) */
  iosSafari: boolean;
  /** Update available */
  updateAvailable: boolean;
  /** Apply pending update (runs the full update flow, then reloads) */
  applyUpdate: (() => Promise<void>) | null;
  /** Current update lifecycle stage */
  updateStage: UpdateStage;
  /** 0–100 progress through the update flow */
  updateProgress: number;
  /** True once the user has tapped apply and the flow is running */
  updating: boolean;
  /** Trigger native install prompt */
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

export function usePWAInstall(): UsePWAInstallReturn {
  const [installable, setInstallable] = useState(isInstallable());
  const [installed] = useState(isStandalone());
  const [iosSafari] = useState(isIosSafari());
  const [applyUpdate, setApplyUpdate] = useState<(() => Promise<void>) | null>(null);
  const [progress, setProgress] = useState<UpdateProgress>({ stage: 'idle', percent: 0 });

  useEffect(() => {
    const unsub1 = onInstallAvailable((v) => setInstallable(v));
    const unsub2 = onUpdateAvailable((apply) => {
      setApplyUpdate(() => apply);
    });
    const unsub3 = onUpdateProgress((p) => setProgress(p));
    return () => {
      unsub1();
      unsub2();
      unsub3();
    };
  }, []);

  return {
    installable,
    installed,
    iosSafari,
    updateAvailable: applyUpdate !== null,
    applyUpdate,
    updateStage: progress.stage,
    updateProgress: progress.percent,
    updating: progress.stage !== 'idle',
    install: triggerInstall
  };
}
