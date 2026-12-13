import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface BreadcrumbItem {
  label: ReactNode;
  /** Where it links. Leave it off the last item: that's the page you're on. */
  href?: string;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** From the top of the site down to the current page. The last item is the current page. */
  items: BreadcrumbItem[];
  /** The link component to render, e.g. Next.js `Link`. Default `a`. */
  as?: ElementType;
}

/**
 * Where a page sits, as a quiet line of spaced capitals: Portfolio / Photo / Miami Vice Fever
 * Dream. Earlier steps are links, muted until hovered; the last is the current page, in full
 * text colour and not a link.
 *
 * @example
 * <Breadcrumb items={[{ label: 'Portfolio', href: '/portfolio' }, { label: 'Miami Vice Fever Dream' }]} />
 */
export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, as: LinkComponent = 'a', className, ...rest },
  ref,
) {
  return (
    <nav aria-label="Breadcrumb" {...rest} ref={ref} className={cx('jr-breadcrumb', className)}>
      <ol className="jr-breadcrumb-list">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="jr-breadcrumb-item">
              {i > 0 && (
                <span className="jr-breadcrumb-sep" aria-hidden="true">
                  /
                </span>
              )}
              {last || !item.href ? (
                <span className={cx(last && 'jr-breadcrumb-current')} aria-current={last ? 'page' : undefined}>
                  {item.label}
                </span>
              ) : (
                <LinkComponent href={item.href} className="jr-breadcrumb-link">
                  {item.label}
                </LinkComponent>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
