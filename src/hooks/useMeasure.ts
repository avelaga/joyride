import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';

// useLayoutEffect warns during server rendering; useEffect is the safe stand-in there
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface Size {
  width: number;
  height: number;
}

/**
 * The element's size, measured before the first paint and kept current with a
 * ResizeObserver, which is disconnected on cleanup. Starts at 0 × 0 until measured.
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null);
 * const { width } = useMeasure(ref);
 */
export function useMeasure<T extends Element>(ref: RefObject<T | null>): Size {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const width = Math.floor((el as unknown as HTMLElement).clientWidth ?? el.getBoundingClientRect().width);
      const height = Math.floor((el as unknown as HTMLElement).clientHeight ?? el.getBoundingClientRect().height);
      setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return size;
}
