import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Sanity check — make missing config obvious in dev
if (!firebaseConfig.apiKey) {
  console.error(
    '⚠️ Firebase config missing. Copy .env.example to .env and fill in your Firebase project credentials.'
  );
}

export const app: FirebaseApp = initializeApp(firebaseConfig);

export const auth: Auth = getAuth(app);

// Firestore with offline-first persistent cache (IndexedDB) and multi-tab sync
export const db: Firestore = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Firestore collection paths — keep all in one place for easy refactor
export const COLLECTIONS = {
  users: 'users',
  logs: (uid: string) => `users/${uid}/logs`,
  foodEntries: (uid: string) => `users/${uid}/foodEntries`,
  achievements: (uid: string) => `users/${uid}/achievements`,
  chatMessages: (uid: string) => `users/${uid}/chatMessages`,
  pointsTxns: (uid: string) => `users/${uid}/pointsTxns`,
  /** E2E friend conversations (doc id = sorted uid pair) */
  conversations: 'conversations',
  /** Encrypted messages under a conversation */
  conversationMessages: (cid: string) => `conversations/${cid}/messages`,
  friendships: 'friendships',
  activities: 'activities',
  leaderboards: 'leaderboards',
  challenges: 'challenges',
  referrals: 'referrals',
  /** referralCodes/{code} → { uid } — reverse lookup for redemption */
  referralCodes: 'referralCodes'
} as const;
