import { useEffect, useRef, type RefObject } from 'react';

export interface SwipeOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeDown?: () => void;
  onSwipeUp?: () => void;
  /** Distance in px a finger must travel to count as a swipe. Default 50. */
  threshold?: number;
  /** Which pointers swipe. Default touch and pen: a mouse drag shouldn't page a photo. */
  pointerTypes?: string[];
  /** Turn it off without unmounting. Default true. */
  enabled?: boolean;
}

/**
 * Calls back on a one-finger swipe across the element. A second finger cancels the gesture,
 * so pinch-zoom is never mistaken for a swipe. The motion must be mostly in one direction.
 * Give the element `touch-action: none` (or `pan-y`) so the browser doesn't scroll instead.
 *
 * @example
 * useSwipe(stageRef, { onSwipeLeft: next, onSwipeRight: prev, onSwipeDown: close });
 */
export function useSwipe<T extends HTMLElement>(ref: RefObject<T | null>, options: SwipeOptions): void {
  const latest = useRef(options);
  latest.current = options;
  const enabled = options.enabled ?? true;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const active = new Map<number, { x: number; y: number }>();
    let start: { id: number; x: number; y: number } | null = null;

    const types = () => latest.current.pointerTypes ?? ['touch', 'pen'];

    const onDown = (e: PointerEvent) => {
      if (!types().includes(e.pointerType)) return;
      active.set(e.pointerId, { x: e.clientX, y: e.clientY });
      // A second pointer means a pinch or a two-finger gesture: not a swipe
      start = active.size === 1 ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
    };

    const onUp = (e: PointerEvent) => {
      const s = start;
      active.delete(e.pointerId);
      if (!s || s.id !== e.pointerId) return;
      start = null;
      const { threshold = 50, onSwipeLeft, onSwipeRight, onSwipeDown, onSwipeUp } = latest.current;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      if (ax >= threshold && ax > ay * 1.2) (dx < 0 ? onSwipeLeft : onSwipeRight)?.();
      else if (ay >= threshold && ay > ax * 1.2) (dy > 0 ? onSwipeDown : onSwipeUp)?.();
    };

    const onCancel = (e: PointerEvent) => {
      active.delete(e.pointerId);
      if (start?.id === e.pointerId) start = null;
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onCancel);
    };
  }, [ref, enabled]);
}
