import { forwardRef, type ButtonHTMLAttributes, type ReactElement } from 'react';
import { cx } from '../utils';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** What the button does, for screen readers: "Close", "Next photo". Required: the icon has no words. */
  label: string;
  /** One icon from the set, e.g. `<CloseIcon />`. */
  children: ReactElement;
  /** Same as Button: `secondary` (default) dotted, `primary` solid. */
  variant?: 'primary' | 'secondary';
  /** Matches Button's heights, so the two sit in a row together. */
  size?: 'default' | 'large';
}

/**
 * A square button holding one icon: close, previous, next. Only for actions whose icon is
 * unmistakable; anything else gets a Button with words.
 *
 * @example
 * <IconButton label="Close"><CloseIcon /></IconButton>
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, children, variant = 'secondary', size = 'default', type = 'button', className, ...rest },
  ref,
) {
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      aria-label={label}
      className={cx('jr-button', `jr-button--${variant}`, 'jr-icon-button', size === 'large' && 'jr-icon-button--large', className)}
    >
      {children}
    </button>
  );
});
