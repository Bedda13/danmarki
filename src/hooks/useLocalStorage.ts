
'use client';

import { useState, useEffect, useRef, Dispatch, SetStateAction } from 'react';

/**
 * Hook personnalisé optimisé pour éviter le flickering d'hydratation et les boucles de rendu.
 */
export function useLocalStorage<T>(key: string, initialValue: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  // 1. Initialisation stable pour le SSR
  const [storedValue, setStoredValue] = useState<T>(() => {
    return typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue;
  });

  const isMounted = useRef(false);

  // 2. Chargement unique au montage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      console.warn(`useLocalStorage read error: ${key}`, error);
    }
    isMounted.current = true;
  }, [key]);

  // 3. Sauvegarde uniquement si monté et si la valeur change réellement
  useEffect(() => {
    if (!isMounted.current) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`useLocalStorage write error: ${key}`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
