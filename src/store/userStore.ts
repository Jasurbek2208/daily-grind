import { create } from 'zustand';
import type { UserProfile } from '@/types';
import { updateUserProfile, createUserProfile } from '@/lib/userProfile';

interface UserState {
  profile: UserProfile | null;
  /** True while initial profile fetch / subscription is in flight */
  loading: boolean;
  error: string | null;

  /** Setter (called by useProfileSync from Firestore snapshot) */
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;

  /** Create profile for new user (onboarding flow) */
  create: (
    uid: string,
    initial: Pick<UserProfile, 'displayName' | 'email' | 'photoURL' | 'weight' | 'height'> &
      Partial<Pick<UserProfile, 'age' | 'goal'>>
  ) => Promise<{ referralApplied: boolean }>;

  /** Persist partial profile updates with optimistic UI */
  update: (updates: Partial<UserProfile>) => Promise<void>;

  /** Clear local state (called on sign out) */
  reset: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  loading: true,
  error: null,

  setProfile: (profile) => set({ profile, error: null }),
  setLoading: (loading) => set({ loading }),

  create: async (uid, initial) => {
    set({ loading: true, error: null });
    try {
      const result = await createUserProfile(uid, initial);
      return { referralApplied: result.referralApplied };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Profile yaratish xatosi";
      set({ error: message, loading: false });
      throw err;
    }
  },

  update: async (updates) => {
    const current = get().profile;
    if (!current) throw new Error('No active profile');

    // Optimistic update; real-time subscription will reconcile after server confirms
    const optimistic = { ...current, ...updates } as UserProfile;
    set({ profile: optimistic });

    try {
      await updateUserProfile(current.uid, updates);
    } catch (err) {
      // Rollback on failure
      set({
        profile: current,
        error: err instanceof Error ? err.message : 'Update failed'
      });
      throw err;
    }
  },

  reset: () => set({ profile: null, error: null, loading: false })
}));
