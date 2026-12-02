import { useCallback, useEffect, useRef, useState } from 'react';

/** useState persisted in localStorage, synced across tabs. */
export function useLocalStorage<T>(key: string, initial: T) {
  const fallback = useRef(initial);
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or disabled — keep in-memory state */
    }
  }, [key, value]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key && e.key !== null) return;
      try {
        setValue(e.newValue === null ? fallback.current : JSON.parse(e.newValue));
      } catch {
        // Keep the current preference if another tab wrote malformed JSON.
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  const update = useCallback((v: T | ((p: T) => T)) => setValue(v), []);
  return [value, update] as const;
}
