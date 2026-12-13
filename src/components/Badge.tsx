import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../utils';

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * What the badge reports. Each uses its `color.status.*` role (text, line and, when solid,
   * fill); in Halftone they're all the text colour, so the word carries the meaning.
   * Default `neutral`.
   */
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  /**
   * - `outline` (default): the dotted box.
   * - `solid`: filled, for the one badge that must stand out.
   * - `count`: a number in tabular figures, small and boxed, for a chip or button
   *   ("Filters 3", "Cart 2"). Give the surrounding control words that say what's counted.
   */
  variant?: 'outline' | 'solid' | 'count';
  /** Always a word or two ("Sold out", "New", "Shipped"), never an icon or colour alone. A number for `count`. */
  children: string | number;
}

/**
 * A small status word in a square dotted box: "Sold out", "Shipped", "Draft". Not a pill,
 * unless the theme rounds `radius.chip`. For marking one fact on a title without a box, use Marker.
 *
 * @example
 * <Badge tone="danger">Sold out</Badge>
 * <Button>Filters <Badge variant="count">3</Badge></Button>
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', variant = 'outline', className, children, ...rest },
  ref,
) {
  return (
    <span
      {...rest}
      ref={ref}
      className={cx('jr-badge', `jr-badge--${tone}`, variant !== 'outline' && `jr-badge--${variant}`, className)}
    >
      {children}
    </span>
  );
});
