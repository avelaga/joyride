import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';
import { ArrowLeftIcon, ArrowRightIcon } from './Icon';

export interface PagerLink {
  /** What it is, short: "Roll 41", "Older post". */
  label: ReactNode;
  /** Its name, under the label: "Portra 400", the post's title. */
  title?: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface PagerProps extends HTMLAttributes<HTMLElement> {
  /** The one before. Leave it out at the start: that side stays empty. */
  prev?: PagerLink;
  /** The one after. */
  next?: PagerLink;
  /** Names the navigation for screen readers. Default "Pagination". Say what's paged: "Rolls". */
  label?: string;
  /** The link component, e.g. Next.js `Link`. Default `a`. */
  as?: ElementType;
}

/**
 * Previous and next, with names: the roll before and after, the older and newer post. For a
 * sequence read one at a time. For numbered pages of a list, use Pagination.
 *
 * @example
 * <Pager label="Rolls" prev={{ label: 'Roll 41', title: 'Portra 400', href: '/rolls/41' }}
 *   next={{ label: 'Roll 43', title: 'HP5 at 1600', href: '/rolls/43' }} />
 */
export const Pager = forwardRef<HTMLElement, PagerProps>(function Pager(
  { prev, next, label = 'Pagination', as: LinkComponent = 'a', className, ...rest },
  ref,
) {
  const item = (link: PagerLink | undefined, side: 'prev' | 'next') => {
    if (!link) return <span className="jr-pager-empty" />;
    const Icon = side === 'prev' ? ArrowLeftIcon : ArrowRightIcon;
    const content = (
      <>
        <span className="jr-pager-label">
          {side === 'prev' && <Icon />}
          {link.label}
          {side === 'next' && <Icon />}
        </span>
        {link.title && <span className="jr-pager-title">{link.title}</span>}
      </>
    );
    const props = { className: cx('jr-pager-link', `jr-pager-link--${side}`), rel: side };
    return link.href !== undefined ? (
      <LinkComponent {...props} href={link.href} onClick={link.onClick}>
        {content}
      </LinkComponent>
    ) : (
      <button type="button" {...props} onClick={link.onClick}>
        {content}
      </button>
    );
  };

  return (
    <nav {...rest} ref={ref} aria-label={label} className={cx('jr-pager', className)}>
      {item(prev, 'prev')}
      {item(next, 'next')}
    </nav>
  );
});
