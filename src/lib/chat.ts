import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  increment,
  writeBatch,
  query,
  where,
  limit
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { Encrypted } from './crypto';

/** Stable conversation id from two UIDs (matches friendshipId shape) */
export function conversationId(a: string, b: string): string {
  return [a, b].sort().join('_');
}

/** Create the conversation doc if it doesn't exist yet. Idempotent. */
export async function ensureConversation(myUid: string, otherUid: string): Promise<string> {
  const id = conversationId(myUid, otherUid);
  const ref = doc(db, COLLECTIONS.conversations, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      id,
      users: [myUid, otherUid].sort(),
      unread: { [myUid]: 0, [otherUid]: 0 },
      createdAt: Date.now(),
      updatedAt: Date.now(),
      _serverUpdatedAt: serverTimestamp()
    });
  }
  return id;
}

/**
 * Send one encrypted message. Writes the message doc AND updates the
 * conversation's denormalized preview + the receiver's unread counter.
 * 2 writes per message — cheap and predictable for Firestore billing.
 */
export async function sendMessage(
  id: string,
  myUid: string,
  otherUid: string,
  payload: Encrypted
): Promise<void> {
  const now = Date.now();
  await addDoc(collection(db, COLLECTIONS.conversationMessages(id)), {
    senderUid: myUid,
    // Denormalized members so security rules can gate each message without a
    // parent lookup (avoids races on brand-new conversations + cheaper reads).
    users: [myUid, otherUid].sort(),
    ciphertext: payload.ct,
    iv: payload.iv,
    createdAt: now,
    _serverCreatedAt: serverTimestamp()
  });

  await setDoc(
    doc(db, COLLECTIONS.conversations, id),
    {
      id,
      users: [myUid, otherUid].sort(),
      lastCiphertext: payload.ct,
      lastIv: payload.iv,
      lastSenderUid: myUid,
      lastMessageAt: now,
      unread: { [otherUid]: increment(1) },
      // sending clears my own typing flag
      typing: { [myUid]: 0 },
      updatedAt: now,
      _serverUpdatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

/** Reset my unread counter (call when the chat is open / messages seen). */
export async function markRead(id: string, myUid: string): Promise<void> {
  try {
    await updateDoc(doc(db, COLLECTIONS.conversations, id), {
      [`unread.${myUid}`]: 0
    });
  } catch {
    // conversation may not exist yet — safe to ignore
  }
}

/** Throttled by the caller: record that I'm typing right now. */
export async function setTyping(id: string, myUid: string, isTyping: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, COLLECTIONS.conversations, id), {
      [`typing.${myUid}`]: isTyping ? Date.now() : 0
    });
  } catch {
    // ignore
  }
}

/** Has this pair actually exchanged at least one message? (for unfriend warning) */
export async function conversationHasMessages(myUid: string, otherUid: string): Promise<boolean> {
  const id = conversationId(myUid, otherUid);
  const snap = await getDoc(doc(db, COLLECTIONS.conversations, id));
  return snap.exists() && !!snap.data()?.lastMessageAt;
}

/**
 * Permanently delete a conversation and ALL its messages.
 * Called when a friendship is removed so no trace of the chat remains.
 * `myUid` is needed because message reads are gated by the `users` field.
 */
export async function deleteConversation(id: string, myUid: string): Promise<void> {
  const msgCol = collection(db, COLLECTIONS.conversationMessages(id));
  // Delete messages in batches of 400 (Firestore batch limit is 500)
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const snap = await getDocs(
      query(msgCol, where('users', 'array-contains', myUid), limit(400))
    );
    if (snap.empty) break;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    if (snap.size < 400) break;
  }
  await deleteDoc(doc(db, COLLECTIONS.conversations, id));
}
