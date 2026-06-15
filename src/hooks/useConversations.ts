import { useEffect, useMemo, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { Conversation } from '@/types';

export interface UseConversationsReturn {
  conversations: Conversation[];
  /** unread count keyed by the OTHER user's uid (for friend-list badges) */
  unreadByUid: Record<string, number>;
  totalUnread: number;
}

/**
 * Subscribe to all my conversations (for unread badges + a chat list).
 * Only conversations that have at least one message (lastMessageAt set) appear.
 */
export function useConversations(uid: string | null): UseConversationsReturn {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    if (!uid) {
      setConversations([]);
      return;
    }
    const q = query(
      collection(db, COLLECTIONS.conversations),
      where('users', 'array-contains', uid),
      orderBy('lastMessageAt', 'desc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => setConversations(snap.docs.map((d) => d.data() as Conversation)),
      (err) => console.warn('useConversations error:', err)
    );
    return unsub;
  }, [uid]);

  return useMemo(() => {
    const unreadByUid: Record<string, number> = {};
    let total = 0;
    if (uid) {
      for (const c of conversations) {
        const other = c.users[0] === uid ? c.users[1] : c.users[0];
        const n = c.unread?.[uid] ?? 0;
        unreadByUid[other] = n;
        total += n;
      }
    }
    return { conversations, unreadByUid, totalUnread: total };
  }, [conversations, uid]);
}
