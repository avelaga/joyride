import { useEffect, useRef, type RefObject } from 'react';

export type HotkeyHandler = (event: KeyboardEvent) => void;

export interface HotkeyOptions {
  /** Turn every shortcut off, e.g. while a dialog is open. Default true. */
  enabled?: boolean;
  /** Where to listen. Default `window`. A ref limits shortcuts to one element and its children. */
  target?: EventTarget | RefObject<EventTarget | null> | null;
}

interface Combo {
  key: string;
  shift: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
}

/** Parses "shift+k", "mod+s", "Escape", "[" into a combo. `mod` is Meta on Apple, Ctrl elsewhere. */
export function parseHotkey(combo: string): Combo {
  // "+" on its own is a key; otherwise split on "+"
  const parts = combo === '+' ? ['+'] : combo.split('+').map((p) => p.trim());
  const key = (parts.pop() || '').toLowerCase();
  const mods = new Set(parts.map((p) => p.toLowerCase()));
  const apple = typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
  return {
    key,
    shift: mods.has('shift'),
    ctrl: mods.has('ctrl') || mods.has('control') || (mods.has('mod') && !apple),
    meta: mods.has('meta') || mods.has('cmd') || (mods.has('mod') && apple),
    alt: mods.has('alt') || mods.has('option'),
  };
}

/** Whether a key event matches a combo. Letters must match Shift exactly; symbols ignore it. */
export function matchesHotkey(event: KeyboardEvent, combo: Combo): boolean {
  if (event.key.toLowerCase() !== combo.key) return false;
  if (event.ctrlKey !== combo.ctrl || event.metaKey !== combo.meta || event.altKey !== combo.alt) return false;
  // A symbol like "?" or "[" may need Shift to type; only letters and named keys check it
  const isLetterOrNamed = /^[a-z]$/.test(combo.key) || combo.key.length > 1;
  if (isLetterOrNamed && event.shiftKey !== combo.shift) return false;
  return true;
}

/** True when the event comes from somewhere the user is typing. */
export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el.tagName !== 'string') return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable || el.getAttribute?.('contenteditable') === 'true';
}

/**
 * Keyboard shortcuts. Keys are combos like `'j'`, `'shift+k'`, `'['`, `'Escape'`,
 * `'ArrowLeft'` or `'mod+s'`. Shortcuts never fire while someone is typing in a field,
 * and a plain key never fires with Ctrl, Cmd or Alt held, so browser shortcuts keep working.
 * Listeners are removed on unmount.
 *
 * @example
 * useHotkeys({ ArrowLeft: prev, ArrowRight: next, j: next, k: prev, Escape: close });
 */
export function useHotkeys(map: Record<string, HotkeyHandler>, options: HotkeyOptions = {}): void {
  const { enabled = true, target } = options;
  // The latest handlers, without re-adding the listener on every render
  const handlers = useRef(map);
  handlers.current = map;

  useEffect(() => {
    if (!enabled) return;
    const node: EventTarget | null =
      target && 'current' in (target as RefObject<EventTarget>)
        ? (target as RefObject<EventTarget | null>).current
        : (target as EventTarget | null | undefined) ?? (typeof window !== 'undefined' ? window : null);
    if (!node) return;
    const combos = Object.keys(handlers.current).map((k) => [k, parseHotkey(k)] as const);

    const onKey = (e: Event) => {
      const event = e as KeyboardEvent;
      if (event.defaultPrevented || event.isComposing || isTypingTarget(event.target)) return;
      for (const [name, combo] of combos) {
        if (matchesHotkey(event, combo)) {
          handlers.current[name]?.(event);
          return;
        }
      }
    };
    node.addEventListener('keydown', onKey);
    return () => node.removeEventListener('keydown', onKey);
    // Re-subscribe when the set of keys changes, not when handlers change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, target, Object.keys(map).join('|')]);
}
