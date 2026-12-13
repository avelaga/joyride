import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useLocalPreference } from './useLocalPreference';

export type ModeSetting = 'dark' | 'light' | 'auto';

/** The localStorage key the mode is kept under. modeScript reads the same key. */
export const MODE_STORAGE_KEY = 'jr-mode';

const LIGHT_QUERY = '(prefers-color-scheme: light)';

function subscribeSystem(notify: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia(LIGHT_QUERY);
  query.addEventListener?.('change', notify);
  return () => query.removeEventListener?.('change', notify);
}

const systemIsLight = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(LIGHT_QUERY).matches;

export interface UseModeResult {
  /** What the person chose: dark, light, or auto (follow the system). */
  mode: ModeSetting;
  /** What's showing now: auto resolved to dark or light. */
  resolved: 'dark' | 'light';
  /** Change the mode, remember it, and apply it to <html>. */
  setMode: (mode: ModeSetting) => void;
}

/**
 * The page's colour mode, remembered in localStorage and applied as `data-jr-mode` on
 * `<html>`. `auto` follows the operating system and updates when it changes. Pair with
 * `modeScript` in `<head>` so the stored mode applies before the first paint.
 *
 * @example
 * const { mode, resolved, setMode } = useMode();
 */
export function useMode(defaultMode: ModeSetting = 'dark'): UseModeResult {
  const [stored, setStored] = useLocalPreference<ModeSetting>(MODE_STORAGE_KEY, defaultMode);
  const mode: ModeSetting = stored === 'dark' || stored === 'light' || stored === 'auto' ? stored : defaultMode;
  const light = useSyncExternalStore(subscribeSystem, systemIsLight, () => false);
  const resolved = mode === 'auto' ? (light ? 'light' : 'dark') : mode;

  useEffect(() => {
    document.documentElement.setAttribute('data-jr-mode', mode);
  }, [mode]);

  const setMode = useCallback((next: ModeSetting) => setStored(next), [setStored]);
  return { mode, resolved, setMode };
}

/**
 * An inline script for `<head>` that applies the stored mode before the page paints, so a
 * light-mode visitor never sees a dark flash. In Next.js (App Router):
 *
 * @example
 * <html data-jr-mode="dark" suppressHydrationWarning>
 *   <head><script dangerouslySetInnerHTML={{ __html: modeScript }} /></head>
 */
export const modeScript = `(function(){try{var m=JSON.parse(localStorage.getItem('${MODE_STORAGE_KEY}'));if(m==='dark'||m==='light'||m==='auto')document.documentElement.setAttribute('data-jr-mode',m)}catch(e){}})();`;
