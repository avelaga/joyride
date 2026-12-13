import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface MeterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The amount. */
  value: number;
  /** The amount that fills the bar, usually the largest value in the column. */
  max: number;
  /** The low end. Default 0. */
  min?: number;
  /**
   * What the bar measures, for screen readers: "Groceries, share of spending". Required: a bar
   * alone means nothing to someone who can't see it.
   */
  label: string;
  /** How a screen reader reads the value: "$412". Default: the number. */
  valueText?: string;
  /**
   * The bar's colour: a chart series (1–8), matching that category's colour in a chart, or
   * `text` (default) for a single neutral bar.
   */
  tone?: 'text' | 'muted' | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  /** Visible text beside the bar, e.g. the formatted value. */
  children?: ReactNode;
}

/**
 * A short horizontal bar sized to a value: how big this row is next to the others. Made for
 * table cells. It measures an amount, so it's a `meter`; for a task moving toward done, use
 * `Progress`.
 *
 * @example
 * <Meter value={412} max={980} label="Groceries, share of the largest category" tone={1}>$412</Meter>
 */
export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter(
  { value, max, min = 0, label, valueText, tone = 'text', className, children, ...rest },
  ref,
) {
  const span = max - min;
  const ratio = span > 0 ? Math.min(1, Math.max(0, (value - min) / span)) : 0;
  const color =
    typeof tone === 'number' ? `var(--jr-color-viz-${tone})` : tone === 'muted' ? 'var(--jr-color-text-muted)' : 'var(--jr-color-text)';

  return (
    <div {...rest} ref={ref} className={cx('jr-meter', className)}>
      <div
        className="jr-meter-track"
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
      >
        <div className="jr-meter-fill" style={{ width: `${ratio * 100}%`, background: color }} />
      </div>
      {children != null && <span className="jr-meter-text">{children}</span>}
    </div>
  );
});
