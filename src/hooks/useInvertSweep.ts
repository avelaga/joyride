import { useCallback, useEffect, useRef } from 'react';

const FALLBACK_IN_MS = 1100;
const FALLBACK_OUT_MS = 700;

// Reads a duration token ("1.1s", "700ms") off the element, so the sweep follows the theme
function durationMs(el: Element, name: string, fallback: number): number {
  const raw = getComputedStyle(el).getPropertyValue(name).trim();
  if (!raw) return fallback;
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return fallback;
  return raw.endsWith('ms') ? n : n * 1000;
}

// The bar's current scaleX, read from its live transform, so every move starts from where it is
function currentScale(el: Element): number {
  const matrix = getComputedStyle(el).transform;
  if (!matrix || matrix === 'none') return 0;
  const value = parseFloat(matrix.slice(matrix.indexOf('(') + 1));
  return Number.isNaN(value) ? 0 : value;
}

export interface InvertSweep {
  /** Spread on the bar element (a `<span>` inside the target, which needs `position: relative`). */
  barProps: { ref: (el: HTMLElement | null) => void; className: string; 'aria-hidden': true };
  /** Sweep in. Ignored on touch screens unless `force` (keyboard focus passes it). */
  show: (force?: boolean) => void;
  /** Ease back out, from wherever the bar is. */
  hide: () => void;
  /** Pointer handlers for the target. */
  handlers: { onPointerEnter: () => void; onPointerLeave: () => void };
}

/**
 * The card-title hover from abhi.work, made from V1's menu sweep: a white bar with
 * `mix-blend-mode: difference` sweeps left to right across the target, inverting whatever
 * it covers, over `duration.sweep-in` (1.1s), and eases back over `duration.sweep-out`
 * (0.7s) when the pointer leaves.
 *
 * It's driven by the Web Animations API, not a CSS transition. Browsers cut an interrupted
 * transition's reverse short in proportion to how far it got, so a quick hover's bar used
 * to vanish instead of easing out. Here every move starts from wherever the bar is, and
 * leaving always gets its full ease-out. Instant under `prefers-reduced-motion`.
 *
 * @example
 * const sweep = useInvertSweep();
 * <div style={{ position: 'relative' }} {...sweep.handlers}>
 *   <span {...sweep.barProps} />
 *   Miami Vice Fever Dream
 * </div>
 */
export function useInvertSweep(): InvertSweep {
  const bar = useRef<HTMLElement | null>(null);
  const animation = useRef<Animation | null>(null);

  // Cancel any running sweep on unmount (and on React's dev double-mount)
  useEffect(
    () => () => {
      animation.current?.cancel();
      animation.current = null;
    },
    [],
  );

  const to = useCallback((target: 0 | 1) => {
    const el = bar.current;
    if (!el) return;
    const from = currentScale(el);
    animation.current?.cancel();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    // Sweeping in from partway takes only the remaining share of the in-time
    const duration = reduce
      ? 0
      : target === 1
        ? durationMs(el, '--jr-duration-sweep-in', FALLBACK_IN_MS) * (1 - from)
        : durationMs(el, '--jr-duration-sweep-out', FALLBACK_OUT_MS);
    const easing = getComputedStyle(el).getPropertyValue('--jr-easing-standard').trim() || 'ease';
    const host = el.parentElement;
    host?.classList.add('jr-is-sweeping');

    if (typeof el.animate !== 'function') {
      el.style.transform = `scaleX(${target})`;
      if (target === 0) host?.classList.remove('jr-is-sweeping');
      return;
    }
    const run = el.animate([{ transform: `scaleX(${from})` }, { transform: `scaleX(${target})` }], {
      duration,
      easing,
      fill: 'forwards',
    });
    if (target === 0) run.onfinish = () => host?.classList.remove('jr-is-sweeping');
    animation.current = run;
  }, []);

  const show = useCallback(
    (force = false) => {
      // Touch screens have no hover to end a sweep, so only fine pointers get one
      if (!force && !window.matchMedia?.('(hover: hover)').matches) return;
      to(1);
    },
    [to],
  );
  const hide = useCallback(() => to(0), [to]);
  const setBar = useCallback((el: HTMLElement | null) => {
    bar.current = el;
  }, []);

  return {
    barProps: { ref: setBar, className: 'jr-sweep', 'aria-hidden': true },
    show,
    hide,
    handlers: { onPointerEnter: () => show(), onPointerLeave: hide },
  };
}
