import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/config/firebase';
import { nanoId } from './utils';
import type { ActivityData, ActivityType, FriendActivity, UserProfile } from '@/types';

/**
 * Create an activity entry visible to friends.
 * Activities are public to all signed-in users; the client filters by friend list.
 */
export async function createActivity(
  profile: UserProfile,
  type: ActivityType,
  data: ActivityData
): Promise<void> {
  const id = nanoId(14);
  const ref = doc(db, COLLECTIONS.activities, id);

  const activity: FriendActivity = {
    id,
    userId: profile.uid,
    userDisplayName: profile.displayName,
    userPhoto: profile.photoURL,
    type,
    data,
    timestamp: Date.now()
  };

  await setDoc(ref, {
    ...activity,
    _serverTimestamp: serverTimestamp()
  });
}

/**
 * Deduplicate by user+type+date — only ONE activity of a type per day per user.
 * Useful for "completed_day" which should fire once even if user un-completes and re-completes.
 */
export async function createDailyActivity(
  profile: UserProfile,
  type: ActivityType,
  data: ActivityData,
  dateKey: string
): Promise<void> {
  const id = `${profile.uid}_${type}_${dateKey}`;
  const ref = doc(db, COLLECTIONS.activities, id);

  const activity: FriendActivity = {
    id,
    userId: profile.uid,
    userDisplayName: profile.displayName,
    userPhoto: profile.photoURL,
    type,
    data,
    timestamp: Date.now()
  };

  await setDoc(ref, {
    ...activity,
    _serverTimestamp: serverTimestamp()
  });
}
