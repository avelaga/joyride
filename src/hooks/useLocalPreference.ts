import { useCallback, useMemo, useSyncExternalStore } from 'react';

// Same-tab writes don't fire the storage event, so preference writes announce themselves
const LOCAL_EVENT = 'jr-preference';

// Where values live when localStorage is blocked (private windows): until reload
const memory = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

/**
 * A small preference kept in localStorage: a density, a mode, a collapsed panel. Values are
 * stored as JSON. It stays in sync across components and across tabs, renders the default on
 * the server, and falls back to the default when storage is blocked (private windows).
 *
 * @example
 * const [density, setDensity] = useLocalPreference<'small' | 'medium' | 'large'>('spool-density', 'medium');
 */
export function useLocalPreference<T>(key: string, defaultValue: T): [T, (value: T) => void] {
  const subscribe = useCallback(
    (notify: () => void) => {
      const onStorage = (e: Event) => {
        const changed = e instanceof StorageEvent ? e.key : (e as CustomEvent<string>).detail;
        if (changed === key || changed === null) notify();
      };
      window.addEventListener('storage', onStorage);
      window.addEventListener(LOCAL_EVENT, onStorage);
      return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(LOCAL_EVENT, onStorage);
      };
    },
    [key],
  );

  // The raw string is the snapshot: stable between renders, unlike a parsed object
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), () => null);

  const value = useMemo(() => {
    if (raw === null) return defaultValue;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return defaultValue;
    }
    // defaultValue is a starting value, not a dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);

  const setValue = useCallback(
    (next: T) => {
      const json = JSON.stringify(next);
      try {
        window.localStorage.setItem(key, json);
      } catch {
        memory.set(key, json);
      }
      window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: key }));
    },
    [key],
  );

  return [value, setValue];
}
