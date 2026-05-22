import { useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'dg_deepseek_key';

/**
 * Manages the DeepSeek API key in localStorage.
 * Each user provides their own key — never synced to Firestore (security).
 */
export function useAiKey() {
  const [apiKey, setApiKeyState] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEY);
  });

  // Listen for changes in other tabs
  useEffect(() => {
    function handleStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY) {
        setApiKeyState(e.newValue);
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setApiKey = useCallback((key: string | null) => {
    if (key) {
      localStorage.setItem(STORAGE_KEY, key);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    setApiKeyState(key);
  }, []);

  return { apiKey, setApiKey, hasKey: !!apiKey };
}
