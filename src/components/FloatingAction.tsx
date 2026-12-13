import { forwardRef, useEffect, useState, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../utils';
import { ArrowUpIcon } from './Icon';

export interface FloatingActionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** The pill's words. Default: an up arrow and "Top". Add what's in force: "Top · 3 filters". */
  children?: ReactNode;
  /** Px scrolled before it appears. Default 600: well past the first screen. */
  threshold?: number;
  /** Override the scroll rule: always shown (`true`) or hidden (`false`). */
  visible?: boolean;
  /** `end` (default) sits bottom right; `center` sits bottom centre. */
  position?: 'end' | 'center';
  /**
   * Default: scrolls to the top, smoothly unless the visitor prefers reduced motion.
   * Pass your own to do anything else.
   */
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
}

/**
 * A pill that floats at the bottom of the window once you've scrolled down, for the one
 * action you want from anywhere on a long page: back to the top. It fades in and out; while
 * hidden it can't be focused or clicked. It clears the phone's home indicator.
 *
 * @example
 * <FloatingAction>
 *   <ArrowUpIcon /> Top · 3 filters
 * </FloatingAction>
 */
export const FloatingAction = forwardRef<HTMLButtonElement, FloatingActionProps>(function FloatingAction(
  { children, threshold = 600, visible, position = 'end', onClick, className, type = 'button', ...rest },
  ref,
) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (visible !== undefined) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > threshold);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [threshold, visible]);

  const shown = visible ?? scrolled;

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (onClick) return onClick(e);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={cx('jr-floating-action', `jr-floating-action--${position}`, className)}
      data-visible={shown || undefined}
      aria-hidden={!shown || undefined}
      tabIndex={shown ? rest.tabIndex : -1}
      onClick={handleClick}
    >
      {children ?? (
        <>
          <ArrowUpIcon /> Top
        </>
      )}
    </button>
  );
});
