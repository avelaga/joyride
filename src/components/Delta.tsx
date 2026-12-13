import { forwardRef, type HTMLAttributes } from 'react';
import { formatPercent } from '../lib/format';
import { cx } from '../utils';
import { TriangleDownIcon, TriangleUpIcon } from './Icon';

export interface DeltaProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** This period's value. */
  current: number;
  /** The value it's compared with. */
  previous: number;
  /** `pct` (default): the change as a percent of `previous`. `abs`: the difference itself. */
  mode?: 'pct' | 'abs';
  /** Formats the absolute difference (always passed as a positive number), e.g. `(n) => formatMoney(n)`. */
  format?: (magnitude: number) => string;
  /**
   * Changes smaller than this show "≈ same" in the neutral colour. In `pct` mode it's a ratio
   * (0.02 = 2%); in `abs` mode, units. Default 0: any change counts.
   */
  threshold?: number;
  /**
   * Up is bad: for spending, costs, errors. The arrow still points the way the number moved;
   * only the colour role (good or bad) flips.
   */
  invert?: boolean;
  /** What it's compared with, for screen readers: "last month" → "up 8% from last month". */
  comparedTo?: string;
  locale?: string;
}

/**
 * A change between two values: an arrow for direction, the size of the change, and a good or
 * bad colour role. Direction is never shown by colour alone: the arrow and the words carry it,
 * and screen readers hear "up 8% from last month".
 *
 * @example
 * <Delta current={2140} previous={1980} invert comparedTo="last month" />
 */
export const Delta = forwardRef<HTMLSpanElement, DeltaProps>(function Delta(
  { current, previous, mode = 'pct', format, threshold = 0, invert = false, comparedTo, locale, className, ...rest },
  ref,
) {
  const difference = current - previous;
  const ratio = previous === 0 ? (difference === 0 ? 0 : Infinity) : difference / Math.abs(previous);
  const size = mode === 'pct' ? Math.abs(ratio) : Math.abs(difference);
  const same = difference === 0 || size < threshold;
  const up = difference > 0;

  const magnitude =
    mode === 'pct'
      ? Number.isFinite(ratio)
        ? formatPercent(Math.abs(ratio), { locale })
        : 'new'
      : format
        ? format(Math.abs(difference))
        : new Intl.NumberFormat(locale).format(Math.abs(difference));

  const tone = same ? 'neutral' : up !== invert ? 'positive' : 'negative';
  const spoken = same ? 'about the same' : `${up ? 'up' : 'down'} ${magnitude}`;

  return (
    <span {...rest} ref={ref} className={cx('jr-delta', `jr-delta--${tone}`, className)} data-tone={tone}>
      <span className="jr-delta-visible" aria-hidden="true">
        {same ? (
          '≈ same'
        ) : (
          <>
            {up ? <TriangleUpIcon size={10} /> : <TriangleDownIcon size={10} />}
            {magnitude}
          </>
        )}
      </span>
      <span className="jr-visually-hidden">
        {spoken}
        {comparedTo ? ` from ${comparedTo}` : ''}
      </span>
    </span>
  );
});
