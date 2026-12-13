import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * What the badge reports. Each uses its `color.status.*` role; in Halftone they're all the
   * text colour, so the word carries the meaning. Default `neutral`.
   */
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  /** `outline` (default): the dotted box. `solid`: inverted, for the one badge that must stand out. */
  variant?: 'outline' | 'solid';
  /** Always a word or two ("Sold out", "New", "Shipped"), never an icon or colour alone. */
  children: string;
}

/**
 * A small status word in a square dotted box: "Sold out", "Shipped", "Draft". Not a pill.
 * For marking one fact on a title without a box, use Marker.
 *
 * @example
 * <Badge tone="danger">Sold out</Badge>
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', variant = 'outline', className, children, ...rest },
  ref,
) {
  return (
    <span {...rest} ref={ref} className={cx('jr-badge', `jr-badge--${tone}`, variant === 'solid' && 'jr-badge--solid', className)}>
      {children}
    </span>
  );
});
