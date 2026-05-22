import { useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';

/**
 * Applies the resolved theme to document.documentElement
 * and listens to system theme changes when in 'auto' mode.
 */
export function useThemeEffect(): void {
  const theme = useUIStore((s) => s.theme);
  const resolvedTheme = useUIStore((s) => s.resolvedTheme);
  const setResolvedTheme = useUIStore((s) => s.setResolvedTheme);

  // Apply theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);

    // Sync theme-color meta for status bar
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', resolvedTheme === 'dark' ? '#07071a' : '#f0f2f8');
    }
  }, [resolvedTheme]);

  // Listen to system theme changes when in 'auto' mode
  useEffect(() => {
    if (theme !== 'auto') return;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setResolvedTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme, setResolvedTheme]);
}
