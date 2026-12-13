import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** What's happening: "Loading photos", "Sending". Required: screen readers announce it. */
  label: string;
  /** Shows the label beside the dots. Hidden by default (still announced). */
  showLabel?: boolean;
}

/**
 * Work in progress with no known end. Not a spinning circle: three small squares, the
 * meta line's · made square, light up one after another, a step every `duration.fade`.
 * Under `prefers-reduced-motion` the squares hold still and the label shows instead.
 *
 * Prefer Progress when the amount done is known.
 *
 * @example
 * <Spinner label="Loading photos" />
 */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner({ label, showLabel, className, ...rest }, ref) {
  return (
    <span {...rest} ref={ref} role="status" className={cx('jr-spinner', showLabel && 'jr-spinner--labelled', className)}>
      <span className="jr-spinner-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="jr-spinner-label">{label}</span>
    </span>
  );
});

export interface ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** How much is done, from `min` to `max`. Leave it out when the amount is unknown: the bar then moves slowly back and forth. */
  value?: number;
  min?: number;
  max?: number;
  /** Names the task, above the bar, as a Label: "Uploading". */
  label: ReactNode;
  /** Replaces the percentage on the right, e.g. "3 of 12 photos". Also read to screen readers. */
  valueLabel?: string;
}

/**
 * How far a task has got: a dotted track with a solid fill, the label above it and the
 * percentage beside it in tabular figures. Without a `value` it's indeterminate: a short
 * block drifts back and forth, held still under `prefers-reduced-motion`.
 *
 * @example
 * <Progress label="Uploading" value={7} max={12} valueLabel="7 of 12 photos" />
 */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { value, min = 0, max = 100, label, valueLabel, className, ...rest },
  ref,
) {
  const determinate = value != null;
  const clamped = determinate ? Math.min(max, Math.max(min, value)) : min;
  const fraction = max > min ? (clamped - min) / (max - min) : 0;
  const percent = `${Math.round(fraction * 100)}%`;
  const labelId = `${useId()}-label`;

  return (
    <div className={cx('jr-progress', !determinate && 'jr-progress--indeterminate', className)}>
      <div className="jr-progress-head">
        <span className="jr-label" id={labelId}>
          {label}
        </span>
        {determinate && <span className="jr-progress-value">{valueLabel ?? percent}</span>}
      </div>
      <div
        {...rest}
        ref={ref}
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={determinate ? clamped : undefined}
        aria-valuetext={determinate ? (valueLabel ?? percent) : undefined}
        className="jr-progress-track"
      >
        <div className="jr-progress-fill" style={determinate ? { transform: `scaleX(${fraction})` } : undefined} />
      </div>
    </div>
  );
});
