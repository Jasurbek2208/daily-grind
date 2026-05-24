import { useEffect, useState } from 'react';
import {
  isInstallable,
  isStandalone,
  isIosSafari,
  onInstallAvailable,
  onUpdateAvailable,
  triggerInstall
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
  /** Apply pending update (reload page) */
  applyUpdate: (() => void | Promise<void>) | null;
  /** Trigger native install prompt */
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

export function usePWAInstall(): UsePWAInstallReturn {
  const [installable, setInstallable] = useState(isInstallable());
  const [installed] = useState(isStandalone());
  const [iosSafari] = useState(isIosSafari());
  const [applyUpdate, setApplyUpdate] = useState<(() => void | Promise<void>) | null>(null);

  useEffect(() => {
    const unsub1 = onInstallAvailable((v) => setInstallable(v));
    const unsub2 = onUpdateAvailable((apply) => {
      setApplyUpdate(() => apply);
    });
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  return {
    installable,
    installed,
    iosSafari,
    updateAvailable: applyUpdate !== null,
    applyUpdate,
    install: triggerInstall
  };
}
