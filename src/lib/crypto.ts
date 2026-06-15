/**
 * End-to-end encryption for friend chat.
 *
 * Model: each user holds an ECDH P-256 key pair. The PRIVATE key never leaves
 * the device (stored in IndexedDB, non-extractable). The PUBLIC key is published
 * on the user's profile. To talk to a friend we run ECDH(myPrivate, theirPublic)
 * → an AES-GCM 256 key that is identical on both ends and that Firebase can never
 * derive (it only ever stores ciphertext + IV).
 *
 * Tradeoff: keys are device-bound. Switching device/browser or clearing site data
 * generates a fresh key pair, so previously-received messages can no longer be
 * decrypted on the new device. This is the price of true E2E without key escrow.
 */

const DB_NAME = 'dg-e2e';
const STORE = 'identity';

function idbOpen(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) {
        req.result.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await idbOpen();
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

async function idbSet(key: string, value: unknown): Promise<void> {
  const db = await idbOpen();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export interface ChatIdentity {
  /** ECDH private key — non-extractable, device-only */
  privateKey: CryptoKey;
  /** Exported public key (JWK) — safe to publish */
  publicJwk: JsonWebKey;
}

interface StoredIdentity {
  privateKey: CryptoKey;
  publicJwk: JsonWebKey;
}

const ECDH_PARAMS: EcKeyImportParams = { name: 'ECDH', namedCurve: 'P-256' };

/** Load this device's chat identity, creating + storing one on first use. */
export async function loadOrCreateIdentity(uid: string): Promise<ChatIdentity> {
  const key = `identity:${uid}`;
  const existing = await idbGet<StoredIdentity>(key);
  if (existing?.privateKey && existing?.publicJwk) {
    return existing;
  }

  const pair = await crypto.subtle.generateKey(
    ECDH_PARAMS,
    false, // private key NOT extractable — can never leave the device
    ['deriveKey']
  );
  const publicJwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
  const identity: StoredIdentity = { privateKey: pair.privateKey, publicJwk };
  await idbSet(key, identity);
  return identity;
}

/** Stable JSON string for a public JWK (for storing/comparing on the profile). */
export function publicJwkToString(jwk: JsonWebKey): string {
  return JSON.stringify({ kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y });
}

export function parsePublicJwk(s: string): JsonWebKey {
  return JSON.parse(s) as JsonWebKey;
}

/**
 * Derive the shared AES-GCM key for a conversation with a friend.
 * Both parties compute the SAME key from their own private + the other's public.
 */
export async function deriveSharedKey(
  myPrivate: CryptoKey,
  theirPublicJwk: JsonWebKey
): Promise<CryptoKey> {
  const theirPublic = await crypto.subtle.importKey('jwk', theirPublicJwk, ECDH_PARAMS, false, []);
  return crypto.subtle.deriveKey(
    { name: 'ECDH', public: theirPublic },
    myPrivate,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export interface Encrypted {
  ct: string; // base64 ciphertext
  iv: string; // base64 12-byte IV
}

export async function encryptText(key: CryptoKey, plaintext: string): Promise<Encrypted> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(plaintext);
  const buf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  return { ct: bufToB64(buf), iv: bufToB64(iv.buffer) };
}

export async function decryptText(key: CryptoKey, ct: string, iv: string): Promise<string> {
  const buf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64ToBuf(iv) },
    key,
    b64ToBuf(ct)
  );
  return new TextDecoder().decode(buf);
}

// ── base64 helpers (ArrayBuffer ⇄ base64) ──
function bufToB64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  return btoa(bin);
}

function b64ToBuf(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

/** Whether the Web Crypto + IndexedDB stack needed for E2E is available. */
export function isE2ESupported(): boolean {
  return (
    typeof indexedDB !== 'undefined' &&
    typeof crypto !== 'undefined' &&
    !!crypto.subtle &&
    typeof crypto.subtle.deriveKey === 'function'
  );
}
