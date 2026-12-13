import { forwardRef, type ButtonHTMLAttributes, type ReactElement } from 'react';
import { cx } from '../utils';
import { Tooltip } from './Tooltip';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** What the button does, for screen readers and the tooltip: "Close", "Next photo". Required: the icon has no words. */
  label: string;
  /** One icon from the set, e.g. `<CloseIcon />`. */
  children: ReactElement;
  /** Same as Button: `secondary` (default) dotted, `primary` solid. */
  variant?: 'primary' | 'secondary';
  /** Matches Button's heights at each size, so the two sit in a row together. */
  size?: 'small' | 'default' | 'large';
  /** `danger` for a destructive icon action (a trash can). Same rules as Button's tone. */
  tone?: 'default' | 'danger';
  /**
   * Shows `label` in a Tooltip on hover and keyboard focus. Default `true`: an icon alone
   * isn't always clear, and the tooltip costs nothing. Turn it off where the meaning is
   * unmistakable and the tooltip would get in the way, like a dialog's close button.
   */
  tooltip?: boolean;
}

/**
 * A square button holding one icon: close, previous, next. Only for actions whose icon is
 * unmistakable; anything else gets a Button with words. Its label shows as a tooltip.
 *
 * @example
 * <IconButton label="Next photo"><ChevronRightIcon /></IconButton>
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, children, variant = 'secondary', size = 'default', tone = 'default', tooltip = true, type = 'button', className, ...rest },
  ref,
) {
  const button = (
    <button
      {...rest}
      ref={ref}
      type={type}
      aria-label={label}
      className={cx(
        'jr-button',
        `jr-button--${variant}`,
        'jr-icon-button',
        size !== 'default' && `jr-icon-button--${size}`,
        tone === 'danger' && 'jr-button--danger',
        className,
      )}
    >
      {children}
    </button>
  );
  return tooltip ? <Tooltip content={label}>{button}</Tooltip> : button;
});
