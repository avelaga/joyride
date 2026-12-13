import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';
import { ChevronLeftIcon, ChevronRightIcon } from './Icon';
import { IconButton } from './IconButton';

export interface PeriodStepperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Go back one period. Leave out (or set `hasPrevious={false}`) at the first period. */
  onPrevious?: () => void;
  /** Go forward one period. */
  onNext?: () => void;
  /** Whether there is an earlier period. Default: whether `onPrevious` is given. */
  hasPrevious?: boolean;
  /** Whether there is a later period. Default: whether `onNext` is given. */
  hasNext?: boolean;
  /** The unit, for the buttons' names: "month" → "Previous month". Default "month". */
  unit?: string;
  /** The middle: the current period as text ("May '26"), or a Select to jump anywhere. */
  children: ReactNode;
}

/**
 * Step through periods one at a time: ‹ May '26 ›. The middle can be a label or a Select for
 * jumping further; the arrows step one period and disable at the ends.
 *
 * @example
 * <PeriodStepper onPrevious={prev} onNext={next} hasNext={!isLatest}>May '26</PeriodStepper>
 */
export const PeriodStepper = forwardRef<HTMLDivElement, PeriodStepperProps>(function PeriodStepper(
  { onPrevious, onNext, hasPrevious = onPrevious != null, hasNext = onNext != null, unit = 'month', className, children, ...rest },
  ref,
) {
  return (
    <div {...rest} ref={ref} role="group" aria-label={`Choose ${unit}`} className={cx('jr-period', className)}>
      <IconButton label={`Previous ${unit}`} disabled={!hasPrevious} onClick={onPrevious}>
        <ChevronLeftIcon />
      </IconButton>
      <div className="jr-period-current" aria-live="polite">
        {children}
      </div>
      <IconButton label={`Next ${unit}`} disabled={!hasNext} onClick={onNext}>
        <ChevronRightIcon />
      </IconButton>
    </div>
  );
});
