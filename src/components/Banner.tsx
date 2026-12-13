import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';
import { CheckIcon, CloseIcon, InfoIcon, WarningIcon } from './Icon';
import { IconButton } from './IconButton';

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * What kind of news it is. Halftone keeps every tone grayscale, so the tone's word and
   * icon carry the meaning; a theme may tint them.
   * - `danger` and `warning` are announced at once (`role="alert"`); the rest wait their turn.
   */
  tone?: StatusTone;
  /** A short bold line: "Statements are 3 months behind". */
  title?: ReactNode;
  /** One or two sentences under the title. */
  children?: ReactNode;
  /** One action, usually a small Button or Link: "Upload statements". */
  action?: ReactNode;
  /** Shows a close button. Leave it out for a banner that stays until its cause is fixed. */
  onDismiss?: () => void;
  /** A full-width bar at the top of the page that stays while scrolling, like a lockdown notice. */
  sticky?: boolean;
}

const ICONS = { info: InfoIcon, success: CheckIcon, warning: WarningIcon, danger: WarningIcon } as const;

/**
 * A notice that stays on the page until it's dealt with, unlike a Toast, which comes and
 * goes. For a state of the page, not a result of a click: "The archive is locked", "Some
 * statements failed to import".
 *
 * @example
 * <Banner tone="warning" title="Two statements didn't import" action={<Button size="small">Review</Button>}>
 *   They look like duplicates of statements already here.
 * </Banner>
 */
export const Banner = forwardRef<HTMLDivElement, BannerProps>(function Banner(
  { tone = 'neutral', title, children, action, onDismiss, sticky, className, ...rest },
  ref,
) {
  const Icon = tone === 'neutral' ? null : ICONS[tone];
  const urgent = tone === 'danger' || tone === 'warning';
  return (
    <div
      role={urgent ? 'alert' : 'status'}
      {...rest}
      ref={ref}
      className={cx('jr-banner', `jr-banner--${tone}`, sticky && 'jr-banner--sticky', className)}
    >
      {Icon && <Icon className="jr-banner-icon" />}
      <div className="jr-banner-text">
        {title && <div className="jr-banner-title">{title}</div>}
        {children && <div className="jr-banner-body">{children}</div>}
      </div>
      {action && <div className="jr-banner-action">{action}</div>}
      {onDismiss && (
        <IconButton label="Dismiss" className="jr-banner-dismiss" onClick={onDismiss}>
          <CloseIcon />
        </IconButton>
      )}
    </div>
  );
});
