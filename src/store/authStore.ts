import { create } from 'zustand';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User as FirebaseUser
} from 'firebase/auth';
import { auth, googleProvider } from '@/config/firebase';

interface AuthState {
  /** Firebase Auth user object, null if not signed in */
  user: FirebaseUser | null;
  /** Whether the initial auth check has completed */
  initialized: boolean;
  /** Active operation (sign-in/out) */
  loading: boolean;
  /** Last error message, if any */
  error: string | null;

  init: () => () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initialized: false,
  loading: false,
  error: null,

  /** Subscribe to Firebase Auth changes. Returns unsubscribe fn. */
  init: () => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        set({ user, initialized: true });
      },
      (error) => {
        console.error('Auth state error:', error);
        set({ error: error.message, initialized: true });
      }
    );
    return unsubscribe;
  },

  signInWithGoogle: async () => {
    set({ loading: true, error: null });
    try {
      // Popup works on desktop and most modern mobile browsers
      // If popup is blocked, fall back to redirect
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (err) {
        const code = (err as { code?: string }).code;
        if (
          code === 'auth/popup-blocked' ||
          code === 'auth/popup-closed-by-user' ||
          code === 'auth/cancelled-popup-request'
        ) {
          await signInWithRedirect(auth, googleProvider);
        } else {
          throw err;
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Kirish xatosi';
      set({ error: message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    set({ loading: true });
    try {
      await firebaseSignOut(auth);
    } finally {
      set({ loading: false });
    }
  },

  clearError: () => set({ error: null })
}));
