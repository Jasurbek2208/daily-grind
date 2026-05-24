import {
  collection,
  query,
  where,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  getDocs,
  limit,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import type { Friendship, UserProfile } from '@/types';

const MAX_FRIENDS = 30;

/** Stable friendship ID from two UIDs */
export function friendshipId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('_');
}

/**
 * Find user by handle (exact match, lowercase).
 * Returns null if not found.
 */
export async function findUserByHandle(handle: string): Promise<UserProfile | null> {
  const clean = handle.toLowerCase().trim().replace(/^@/, '');
  if (!clean) return null;

  const q = query(
    collection(db, COLLECTIONS.users),
    where('handle', '==', clean),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0]!.data() as UserProfile;
}

/**
 * Search users by displayName (case-insensitive prefix match).
 * Note: Firestore doesn't support case-insensitive natively;
 * this uses range query on the lowercased handle field.
 */
export async function searchUsers(searchTerm: string, currentUid: string): Promise<UserProfile[]> {
  const term = searchTerm.toLowerCase().trim().replace(/^@/, '');
  if (term.length < 2) return [];

  // Handle prefix search using >= and < on string ranges
  const q = query(
    collection(db, COLLECTIONS.users),
    where('handle', '>=', term),
    where('handle', '<', term + '\uf8ff'),
    limit(8)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => d.data() as UserProfile)
    .filter((p) => p.uid !== currentUid);
}

/** Send a friend request (creates a 'pending' friendship doc) */
export async function sendFriendRequest(
  fromProfile: UserProfile,
  toProfile: UserProfile
): Promise<void> {
  if (fromProfile.uid === toProfile.uid) {
    throw new Error("O'zingizga so'rov yubora olmaysiz");
  }

  const id = friendshipId(fromProfile.uid, toProfile.uid);
  const ref = doc(db, COLLECTIONS.friendships, id);

  const data: Friendship = {
    id,
    users: [fromProfile.uid, toProfile.uid].sort() as [string, string],
    status: 'pending',
    initiator: fromProfile.uid,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    initiatorName: fromProfile.displayName,
    initiatorPhoto: fromProfile.photoURL,
    initiatorHandle: fromProfile.handle,
    receiverName: toProfile.displayName,
    receiverPhoto: toProfile.photoURL,
    receiverHandle: toProfile.handle
  };

  await setDoc(ref, {
    ...data,
    _serverCreatedAt: serverTimestamp()
  });
}

export async function acceptFriendRequest(friendshipId: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.friendships, friendshipId);
  await updateDoc(ref, {
    status: 'accepted',
    updatedAt: Date.now(),
    _serverUpdatedAt: serverTimestamp()
  });
}

export async function rejectFriendRequest(friendshipId: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.friendships, friendshipId);
  await deleteDoc(ref);
}

export async function removeFriend(friendshipId: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.friendships, friendshipId);
  await deleteDoc(ref);
}

/** Helper: get the OTHER user's UID from a friendship */
export function otherUid(friendship: Friendship, myUid: string): string {
  return friendship.users[0] === myUid ? friendship.users[1]! : friendship.users[0]!;
}

/** Helper: get denormalized name/photo of OTHER user */
export function otherUserInfo(
  friendship: Friendship,
  myUid: string
): { name: string; photo: string | null; handle: string } {
  const meIsInitiator = friendship.initiator === myUid;
  return {
    name: (meIsInitiator ? friendship.receiverName : friendship.initiatorName) ?? 'User',
    photo: (meIsInitiator ? friendship.receiverPhoto : friendship.initiatorPhoto) ?? null,
    handle: (meIsInitiator ? friendship.receiverHandle : friendship.initiatorHandle) ?? ''
  };
}

/** Add current user's UID to an activity's kudosGivers array */
export async function giveKudos(activityId: string, myUid: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.activities, activityId);
  await updateDoc(ref, { kudosGivers: arrayUnion(myUid) });
}

/** Remove current user's UID from an activity's kudosGivers array */
export async function removeKudos(activityId: string, myUid: string): Promise<void> {
  const ref = doc(db, COLLECTIONS.activities, activityId);
  await updateDoc(ref, { kudosGivers: arrayRemove(myUid) });
}

export { MAX_FRIENDS };
