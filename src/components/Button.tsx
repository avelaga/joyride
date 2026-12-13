import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ElementType, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import { cx, ExternalMark, externalProps } from '../utils';

interface ButtonOwnProps {
  /**
   * - `secondary` (default): the dotted outline.
   * - `primary`: the solid light fill. At most one per view: with no accent colour,
   *   the primary action stands out by contrast alone.
   */
  variant?: 'primary' | 'secondary';
  /**
   * - `small`: tighter padding and a smaller label, for toolbars, table rows and dense tools.
   * - `large`: 16px label and more padding, for the single action a page exists for.
   */
  size?: 'small' | 'default' | 'large';
  /**
   * `danger`: for actions that destroy something (Delete, Remove). A secondary danger button
   * takes the `status.danger` colour for its label and line; a primary one fills with it.
   * The label must still say what's destroyed: colour alone is never the warning.
   */
  tone?: 'default' | 'danger';
  /** An icon before the label, e.g. `<TrashIcon />`. Decorative: the label names the action. */
  icon?: ReactElement;
  /** An icon after the label, e.g. `<ChevronDownIcon />` on a menu trigger. */
  iconEnd?: ReactElement;
  /**
   * The action is running: V2's sending pink, disabled, `aria-busy`. Change the label too
   * ("sending..."). Use with `size="large"`: white on the pink only passes contrast at 16px.
   */
  pending?: boolean;
  className?: string;
  children: ReactNode;
}

export type ButtonAsButtonProps = ButtonOwnProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonOwnProps> & {
    href?: undefined;
    external?: undefined;
    as?: undefined;
  };

export type ButtonAsLinkProps = ButtonOwnProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonOwnProps> & {
    /** Renders a link styled as a button. */
    href: string;
    /** Opens in a new tab and adds ↗︎ after the label. */
    external?: boolean;
    /** The link component to render, e.g. Next.js `Link`. Default `a`. */
    as?: ElementType;
    /** Shown dimmed, `aria-disabled`, and clicks do nothing. */
    disabled?: boolean;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

const preventDefault = (e: MouseEvent) => e.preventDefault();

/**
 * One button for every call to action. Renders a `<button>`, or a link when given `href`.
 *
 * @example
 * <Button variant="primary">Shop merch</Button>
 * <Button href="https://github.com/avelaga/pebble" external>View on GitHub</Button>
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(props, ref) {
  const { variant = 'secondary', size = 'default', tone = 'default', icon, iconEnd, pending = false, className, children, ...rest } = props;
  const classes = cx(
    'jr-button',
    `jr-button--${variant}`,
    size !== 'default' && `jr-button--${size}`,
    tone === 'danger' && 'jr-button--danger',
    pending && 'jr-button--pending',
    className,
  );
  const label = (
    <>
      {icon && <span className="jr-button-icon" aria-hidden="true">{icon}</span>}
      {children}
      {iconEnd && <span className="jr-button-icon" aria-hidden="true">{iconEnd}</span>}
    </>
  );

  if (rest.href !== undefined) {
    const { href, external, as: Component = 'a', disabled, ...anchor } = rest as Omit<ButtonAsLinkProps, keyof ButtonOwnProps>;
    const inactive = disabled || pending;
    return (
      <Component
        {...anchor}
        ref={ref}
        href={href}
        className={classes}
        {...(external ? externalProps : {})}
        {...(inactive ? { 'aria-disabled': true, tabIndex: -1, onClick: preventDefault } : {})}
        {...(pending ? { 'aria-busy': true } : {})}
      >
        {label}
        {external && <ExternalMark />}
      </Component>
    );
  }

  const { type = 'button', disabled, href: _h, external: _e, as: _a, ...button } = rest as ButtonAsButtonProps;
  return (
    <button
      {...button}
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      className={classes}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
    >
      {label}
    </button>
  );
});
