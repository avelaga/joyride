import { forwardRef, type AnchorHTMLAttributes, type ElementType, type ReactNode } from 'react';
import { cx, ExternalMark, externalProps } from '../utils';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /**
   * - `inline` (default): inside running text. A faint underline that brightens on hover.
   * - `strong`: a card's own link. Upright Nimbus Bold, underlined.
   * - `nav`: header nav. Spaced capitals, gray fading to white.
   * - `footer`: footer links. The display face in wide-spaced capitals.
   */
  variant?: 'inline' | 'strong' | 'nav' | 'footer';
  /** The page you're on (nav): white and underlined, `aria-current="page"`. */
  current?: boolean;
  /** Opens in a new tab and adds ↗︎. A link that stays on the site gets no arrow. */
  external?: boolean;
  /** The link component to render, e.g. Next.js `Link`. Default `a`. */
  as?: ElementType;
  href: string;
  children: ReactNode;
}

/**
 * A text link in one of four voices. Links are told apart by underline, case and face, never by colour.
 *
 * @example
 * <Link variant="nav" href="/merch" current>Merch</Link>
 * <Link href="https://storybook.example.com" external>Storybook</Link>
 */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { variant = 'inline', current, external, as: Component = 'a', className, children, ...rest },
  ref,
) {
  return (
    <Component
      {...rest}
      ref={ref}
      className={cx('jr-link', `jr-link--${variant}`, className)}
      aria-current={current ? 'page' : rest['aria-current']}
      {...(external ? externalProps : {})}
    >
      {children}
      {external && <> <ExternalMark /></>}
    </Component>
  );
});
