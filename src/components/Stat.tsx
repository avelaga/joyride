import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface StatProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What the number is: "Spent", "Savings rate". Set in capitals by CSS. */
  label: ReactNode;
  /** The number, already formatted: "$2,140". Set in tabular figures. */
  value: ReactNode;
  /** A change beside the value, usually a `Delta`. */
  delta?: ReactNode;
  /** One muted line of context under the value: "vs $1,980 in April". */
  sub?: ReactNode;
  /** A bar under everything, usually a `Meter` or `Progress`: progress toward a goal. */
  progress?: ReactNode;
  /** Drops the dotted outline, for a stat inside a panel that already has one. */
  plain?: boolean;
}

/**
 * One number that matters, with its label, its change and a line of context. The number is
 * the largest thing in the tile; everything else explains it.
 *
 * @example
 * <Stat label="Spent" value="$2,140" delta={<Delta current={2140} previous={1980} invert comparedTo="April" />} sub="vs $1,980 in April" />
 */
export const Stat = forwardRef<HTMLDivElement, StatProps>(function Stat(
  { label, value, delta, sub, progress, plain, className, ...rest },
  ref,
) {
  return (
    <div {...rest} ref={ref} className={cx('jr-stat', !plain && 'jr-stat--outlined', className)}>
      <span className="jr-label">{label}</span>
      <div className="jr-stat-row">
        <span className="jr-stat-value">{value}</span>
        {delta}
      </div>
      {sub != null && <span className="jr-stat-sub">{sub}</span>}
      {progress != null && <div className="jr-stat-progress">{progress}</div>}
    </div>
  );
});

export interface StatGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Minimum tile width before the row wraps. Default 220px: three across in a 720px column. */
  minItem?: string;
  children: ReactNode;
}

/**
 * Stat tiles in a row that wraps: three across on a desktop column, one per row on a phone.
 *
 * @example
 * <StatGroup><Stat label="Spent" value="$2,140" /><Stat label="Saved" value="$1,310" /></StatGroup>
 */
export const StatGroup = forwardRef<HTMLDivElement, StatGroupProps>(function StatGroup(
  { minItem = '220px', className, style, children, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('jr-stat-group', className)}
      style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(${minItem}, 100%), 1fr))`, ...style }}
    >
      {children}
    </div>
  );
});
