import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

/** A chart series colour: 1–8 from the palette, or `other` for the remainder bucket. */
export type SeriesTone = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 'other';

/** The CSS colour of a series tone, for anything that isn't a Swatch. */
export const seriesColor = (tone: SeriesTone) => `var(--jr-color-viz-${tone})`;

export interface SwatchProps extends HTMLAttributes<HTMLSpanElement> {
  /** The series colour. Default 1. */
  tone?: SeriesTone;
  /**
   * The id of an SVG pattern to fill with instead (from `ChartPatterns`), so the swatch matches
   * a patterned series.
   */
  pattern?: string;
}

/**
 * A small square of a series colour, tying a label to its line or bar in a chart.
 * Decorative: the label next to it says what it is.
 *
 * @example
 * <Swatch tone={2} />
 */
export const Swatch = forwardRef<HTMLSpanElement, SwatchProps>(function Swatch({ tone = 1, pattern, className, style, ...rest }, ref) {
  return (
    <span {...rest} ref={ref} aria-hidden="true" className={cx('jr-swatch', className)} style={{ background: seriesColor(tone), ...style }}>
      {pattern && (
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" fill={`url(#${pattern})`} />
        </svg>
      )}
    </span>
  );
});

export interface LegendItem {
  label: ReactNode;
  tone: SeriesTone;
  /** A value beside the label, e.g. the series total. Set in tabular figures. */
  value?: ReactNode;
  /** Pattern id, when the chart uses patterns. */
  pattern?: string;
}

export interface LegendProps extends HTMLAttributes<HTMLUListElement> {
  items: LegendItem[];
}

/**
 * The key to a chart: a swatch and label per series, in one wrapping row. List series in the
 * same order the chart stacks them.
 *
 * @example
 * <Legend items={[{ label: 'Groceries', tone: 1 }, { label: 'Dining', tone: 2 }, { label: 'Other', tone: 'other' }]} />
 */
export const Legend = forwardRef<HTMLUListElement, LegendProps>(function Legend({ items, className, ...rest }, ref) {
  return (
    <ul {...rest} ref={ref} className={cx('jr-legend', className)}>
      {items.map((item, i) => (
        <li key={i} className="jr-legend-item">
          <Swatch tone={item.tone} pattern={item.pattern} />
          <span>{item.label}</span>
          {item.value != null && <span className="jr-legend-value">{item.value}</span>}
        </li>
      ))}
    </ul>
  );
});
