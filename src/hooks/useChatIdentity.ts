import { useEffect, useState } from 'react';
import {
  loadOrCreateIdentity,
  publicJwkToString,
  isE2ESupported,
  type ChatIdentity
} from '@/lib/crypto';
import { useUserStore } from '@/store/userStore';

export interface UseChatIdentityReturn {
  identity: ChatIdentity | null;
  /** Identity load attempt finished (success or not) */
  ready: boolean;
  supported: boolean;
}

/**
 * Ensures this device has an E2E key pair and publishes the PUBLIC key to the
 * user's profile so friends can derive the shared chat key. Mount once (layout).
 */
export function useChatIdentity(uid: string | null): UseChatIdentityReturn {
  const [identity, setIdentity] = useState<ChatIdentity | null>(null);
  const [ready, setReady] = useState(false);
  const supported = isE2ESupported();
  const profile = useUserStore((s) => s.profile);
  const update = useUserStore((s) => s.update);

  // Load (or create) the device identity
  useEffect(() => {
    if (!uid || !supported) {
      setIdentity(null);
      setReady(true);
      return;
    }
    let cancelled = false;
    setReady(false);
    loadOrCreateIdentity(uid)
      .then((id) => {
        if (cancelled) return;
        setIdentity(id);
        setReady(true);
      })
      .catch((err) => {
        console.warn('chat identity error:', err);
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [uid, supported]);

  // Publish public key when it's missing or changed (device rotation)
  useEffect(() => {
    if (!identity || !profile) return;
    const str = publicJwkToString(identity.publicJwk);
    if (profile.publicKey !== str) {
      update({ publicKey: str }).catch((err) => console.warn('publish key error:', err));
    }
  }, [identity, profile, update]);

  return { identity, ready, supported };
}
