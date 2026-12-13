import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  /**
   * - `default`: between sections, and on top of a title bar.
   * - `soft`: between rows inside a box that is already outlined.
   */
  strength?: 'default' | 'soft';
}

/**
 * The dotted rule. It stops at the content column's edges: lines belong to the content.
 * Never solid or thicker for emphasis: the system has one line.
 */
export const Divider = forwardRef<HTMLHRElement, DividerProps>(function Divider(
  { strength = 'default', className, ...rest },
  ref,
) {
  return <hr {...rest} ref={ref} className={cx('jr-divider', strength === 'soft' && 'jr-divider--soft', className)} />;
});

export interface PanelProps extends HTMLAttributes<HTMLElement> {
  /** Element to render. Default `div`. */
  as?: ElementType;
  /**
   * Adds the dotted outline. Only when the panel sits beside or among other blocks:
   * an outline separates things from their neighbours, so a lone panel doesn't need one.
   */
  outlined?: boolean;
  /** Pulls the padding back out on the left, so the text keeps the page's one left edge. */
  flush?: boolean;
  children: ReactNode;
}

/**
 * A solid patch of the page colour that keeps the dot grid out from behind text.
 * Not a card: no shadow, radius or lighter fill.
 */
export const Panel = forwardRef<HTMLElement, PanelProps>(function Panel(
  { as: Component = 'div', outlined, flush, className, children, ...rest },
  ref,
) {
  return (
    <Component
      {...rest}
      ref={ref}
      className={cx('jr-panel', outlined && 'jr-panel--outlined', flush && 'jr-panel--flush', className)}
    >
      {children}
    </Component>
  );
});
