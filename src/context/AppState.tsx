import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface AppState {
  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => boolean;
  spoilers: boolean;
  setSpoilers: (v: boolean) => void;
}

const Ctx = createContext<AppState | null>(null);

/** Favorites and spoiler preference, both persisted in localStorage. No account needed. */
export function AppStateProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useLocalStorage<string[]>('sbr:favorites', []);
  const [spoilers, setSpoilers] = useLocalStorage<boolean>('sbr:spoilers', false);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);
  const toggleFavorite = useCallback(
    (id: string) => {
      const adding = !favorites.includes(id);
      setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
      return adding;
    },
    [favorites, setFavorites],
  );

  const value = useMemo(
    () => ({ favorites, isFavorite, toggleFavorite, spoilers, setSpoilers }),
    [favorites, isFavorite, toggleFavorite, spoilers, setSpoilers],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState must be used inside AppStateProvider');
  return v;
}
