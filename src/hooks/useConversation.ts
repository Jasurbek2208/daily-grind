import { useCallback, useEffect, useRef, useState } from 'react';
import { collection, doc, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import {
  deriveSharedKey,
  encryptText,
  decryptText,
  parsePublicJwk,
  type ChatIdentity
} from '@/lib/crypto';
import {
  conversationId,
  ensureConversation,
  sendMessage,
  markRead,
  setTyping
} from '@/lib/chat';
import type { Conversation, ConversationMessage, DecryptedMessage } from '@/types';

const PAGE = 30;
const TYPING_TTL = 6000; // ms a typing ping stays "active"
const TYPING_THROTTLE = 3000; // ms between our outgoing typing pings

export interface UseConversationReturn {
  messages: DecryptedMessage[];
  send: (text: string) => Promise<void>;
  notifyTyping: () => void;
  otherTyping: boolean;
  /** Shared key derived — chat is usable */
  canChat: boolean;
  /** The other user hasn't published a key / decryption impossible */
  keyError: boolean;
  /** The friend hasn't enabled chat on any device yet */
  awaitingFriendKey: boolean;
  loadMore: () => void;
  hasMore: boolean;
}

/**
 * Live, end-to-end-encrypted 1:1 conversation.
 * Messages are decrypted locally with the shared key; Firebase only stores ciphertext.
 */
export function useConversation(
  myUid: string | null,
  otherUid: string | null,
  otherPublicKey: string | undefined,
  identity: ChatIdentity | null,
  enabled: boolean
): UseConversationReturn {
  const convId = myUid && otherUid ? conversationId(myUid, otherUid) : '';

  const [raw, setRaw] = useState<ConversationMessage[]>([]);
  const [messages, setMessages] = useState<DecryptedMessage[]>([]);
  const [pageSize, setPageSize] = useState(PAGE);
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [keyError, setKeyError] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const decryptCache = useRef<Map<string, string>>(new Map());
  const typingTimer = useRef<number | null>(null);
  const lastTypingSent = useRef(0);

  // Derive the shared AES key
  useEffect(() => {
    setKeyError(false);
    if (!identity || !otherPublicKey) {
      setKey(null);
      return;
    }
    let cancelled = false;
    deriveSharedKey(identity.privateKey, parsePublicJwk(otherPublicKey))
      .then((k) => {
        if (!cancelled) setKey(k);
      })
      .catch(() => {
        if (!cancelled) setKeyError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [identity, otherPublicKey]);

  // Ensure conversation + subscribe to the latest page of messages
  useEffect(() => {
    if (!enabled || !convId || !myUid || !otherUid) return;
    ensureConversation(myUid, otherUid).catch(() => {});

    const q = query(
      collection(db, COLLECTIONS.conversationMessages(convId)),
      where('users', 'array-contains', myUid),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const arr = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ConversationMessage, 'id'>)
        }));
        arr.reverse(); // oldest → newest
        setRaw(arr);
      },
      (err) => console.warn('conversation messages error:', err)
    );
    return unsub;
  }, [enabled, convId, pageSize, myUid, otherUid]);

  // Subscribe to conversation doc for the other user's typing state
  useEffect(() => {
    if (!enabled || !convId || !otherUid) return;
    const unsub = onSnapshot(doc(db, COLLECTIONS.conversations, convId), (snap) => {
      const data = snap.data() as Conversation | undefined;
      const ts = data?.typing?.[otherUid] ?? 0;
      const active = Date.now() - ts < TYPING_TTL;
      setOtherTyping(active);
      if (typingTimer.current) window.clearTimeout(typingTimer.current);
      if (active) {
        typingTimer.current = window.setTimeout(
          () => setOtherTyping(false),
          TYPING_TTL - (Date.now() - ts)
        );
      }
    });
    return () => {
      unsub();
      if (typingTimer.current) window.clearTimeout(typingTimer.current);
    };
  }, [enabled, convId, otherUid]);

  // Decrypt messages whenever the raw list or key changes
  useEffect(() => {
    if (!key) {
      // Either still deriving, or we genuinely can't decrypt these ciphertexts
      setMessages(
        keyError
          ? raw.map((m) => ({
              id: m.id,
              senderUid: m.senderUid,
              text: '',
              createdAt: m.createdAt,
              failed: true
            }))
          : []
      );
      return;
    }
    let cancelled = false;
    (async () => {
      const out: DecryptedMessage[] = [];
      for (const m of raw) {
        let text = decryptCache.current.get(m.id);
        let failed = false;
        if (text === undefined) {
          try {
            text = await decryptText(key, m.ciphertext, m.iv);
            decryptCache.current.set(m.id, text);
          } catch {
            text = '';
            failed = true;
          }
        }
        out.push({ id: m.id, senderUid: m.senderUid, text, createdAt: m.createdAt, failed });
      }
      if (!cancelled) setMessages(out);
    })();
    return () => {
      cancelled = true;
    };
  }, [raw, key, keyError]);

  // Mark read while the chat is open and there are messages
  useEffect(() => {
    if (enabled && myUid && convId && raw.length > 0) {
      markRead(convId, myUid).catch(() => {});
    }
  }, [enabled, raw.length, convId, myUid]);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!key || !trimmed || !myUid || !otherUid || !convId) return;
      const enc = await encryptText(key, trimmed);
      await sendMessage(convId, myUid, otherUid, enc);
    },
    [key, convId, myUid, otherUid]
  );

  const notifyTyping = useCallback(() => {
    if (!convId || !myUid) return;
    const now = Date.now();
    if (now - lastTypingSent.current > TYPING_THROTTLE) {
      lastTypingSent.current = now;
      setTyping(convId, myUid, true).catch(() => {});
    }
  }, [convId, myUid]);

  return {
    messages,
    send,
    notifyTyping,
    otherTyping,
    canChat: !!key,
    keyError,
    awaitingFriendKey: !otherPublicKey && !!identity,
    loadMore: () => setPageSize((p) => p + PAGE),
    hasMore: raw.length >= pageSize
  };
}
