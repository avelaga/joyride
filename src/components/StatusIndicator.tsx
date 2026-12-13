import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';
import type { StatusTone } from './Banner';

export interface StatusIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  /** The state in a word or two: "Building", "Live", "Private view". Always words: the dot alone means nothing. */
  children: ReactNode;
  /** Colours the dot (in themes that tint status). Default `neutral`. */
  tone?: StatusTone;
  /** The dot breathes while work is under way: building, syncing, categorizing. */
  pulse?: boolean;
  /** A count after the words, in tabular figures so it doesn't jitter: "3/40". */
  progress?: ReactNode;
  /** Announce changes to screen readers (`aria-live="polite"`). Use for a status that updates on its own. */
  live?: boolean;
}

/**
 * A dot and a few words for a background state: a build, a sync, a mode. Quieter than a
 * Banner, and it stays put rather than coming and going like a Toast.
 *
 * @example
 * <StatusIndicator pulse live progress="3/40">Categorizing</StatusIndicator>
 * <StatusIndicator tone="success">Live</StatusIndicator>
 */
export const StatusIndicator = forwardRef<HTMLSpanElement, StatusIndicatorProps>(function StatusIndicator(
  { children, tone = 'neutral', pulse, progress, live, className, ...rest },
  ref,
) {
  return (
    <span
      {...rest}
      ref={ref}
      className={cx('jr-status', `jr-status--${tone}`, className)}
      {...(live ? { role: 'status', 'aria-live': 'polite' as const } : {})}
    >
      <span className={cx('jr-status-dot', pulse && 'jr-pulse')} aria-hidden="true" />
      <span className="jr-status-text">{children}</span>
      {progress != null && <span className="jr-status-progress jr-tabular">{progress}</span>}
    </span>
  );
});
