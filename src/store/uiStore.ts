import { create } from 'zustand';
import { nanoId } from '@/lib/utils';

export type ThemePreference = 'dark' | 'light' | 'auto';
export type ResolvedTheme = 'dark' | 'light';

export type ToastType = 'success' | 'error' | 'info' | 'celebrate';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration: number;
  emoji?: string;
}

interface UIState {
  // Theme
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;

  // Network
  online: boolean;

  // Toasts
  toasts: Toast[];

  // Modal / overlay
  bottomSheet: { id: string; data?: unknown } | null;

  // Actions
  setTheme: (theme: ThemePreference) => void;
  setResolvedTheme: (theme: ResolvedTheme) => void;
  setOnline: (online: boolean) => void;
  pushToast: (opts: { message: string; type?: ToastType; duration?: number; emoji?: string }) => string;
  dismissToast: (id: string) => void;
  openSheet: (id: string, data?: unknown) => void;
  closeSheet: () => void;
}

const THEME_STORAGE_KEY = 'dg_theme_pref';

function loadInitialTheme(): ThemePreference {
  if (typeof window === 'undefined') return 'dark';
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'dark' || stored === 'light' || stored === 'auto') return stored;
  return 'dark';
}

function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref !== 'auto') return pref;
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export const useUIStore = create<UIState>((set, get) => ({
  theme: loadInitialTheme(),
  resolvedTheme: resolveTheme(loadInitialTheme()),
  online: typeof navigator !== 'undefined' ? navigator.onLine : true,
  toasts: [],
  bottomSheet: null,

  setTheme: (theme) => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    set({ theme, resolvedTheme: resolveTheme(theme) });
  },

  setResolvedTheme: (resolvedTheme) => set({ resolvedTheme }),

  setOnline: (online) => set({ online }),

  pushToast: ({ message, type = 'info', duration = 2800, emoji }) => {
    const id = nanoId(8);
    const toast: Toast = { id, message, type, duration, emoji };
    set((state) => ({ toasts: [...state.toasts, toast] }));

    // Auto-dismiss
    if (duration > 0) {
      setTimeout(() => {
        get().dismissToast(id);
      }, duration);
    }
    return id;
  },

  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  openSheet: (id, data) => set({ bottomSheet: { id, data } }),
  closeSheet: () => set({ bottomSheet: null })
}));
