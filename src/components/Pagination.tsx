import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';
import { ChevronLeftIcon, ChevronRightIcon } from './Icon';

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** The current page, counting from 1. */
  page: number;
  /** How many pages there are. */
  pageCount: number;
  /** Called with the chosen page. Use this, or `getHref` for real links. */
  onPageChange?: (page: number) => void;
  /** Renders each page as a link to this address. Better than `onPageChange` when pages have URLs. */
  getHref?: (page: number) => string;
  /** The link component when `getHref` is set, e.g. Next.js `Link`. Default `a`. */
  as?: ElementType;
  /** Pages shown either side of the current one before an ellipsis. Default 1. */
  siblings?: number;
  /**
   * - `numbered` (default): every nearby page as a box.
   * - `compact`: Previous, "Page 3 of 12", Next. For tight spaces and lists where jumping
   *   to page 7 isn't useful.
   */
  variant?: 'numbered' | 'compact';
}

type Slot = number | 'gap-start' | 'gap-end';

/** The page numbers to show: first, last, the current one and its siblings, gaps as ellipses. */
export function paginationRange(page: number, pageCount: number, siblings = 1): Slot[] {
  const total = siblings * 2 + 5; // first, last, current, two gaps
  if (pageCount <= total) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const start = Math.max(page - siblings, 2);
  const end = Math.min(page + siblings, pageCount - 1);
  const slots: Slot[] = [1];
  if (start > 2) slots.push('gap-start');
  for (let p = start; p <= end; p++) slots.push(p);
  if (end < pageCount - 1) slots.push('gap-end');
  slots.push(pageCount);
  return slots;
}

/**
 * Moves through a long sequence a page at a time, like a photo gallery. Pages are small
 * dotted boxes; the current one is inverted, like a chosen size. Previous and next sit at
 * either end and are disabled at the first and last page.
 *
 * @example
 * <Pagination page={3} pageCount={12} getHref={(p) => `/portfolio?page=${p}`} />
 */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, pageCount, onPageChange, getHref, as: LinkComponent = 'a', siblings = 1, variant = 'numbered', className, ...rest },
  ref,
) {
  const control = (target: number, content: ReactNode, opts: { label?: string; current?: boolean; disabled?: boolean; step?: boolean }) => {
    const className = cx('jr-page', opts.step && 'jr-page--step', opts.current && 'jr-page--current');
    const common = {
      className,
      'aria-label': opts.label,
      'aria-current': opts.current ? ('page' as const) : undefined,
    };
    if (getHref && !opts.disabled) {
      return (
        <LinkComponent {...common} href={getHref(target)}>
          {content}
        </LinkComponent>
      );
    }
    if (getHref && opts.disabled) {
      return (
        <span {...common} aria-disabled="true" data-disabled="">
          {content}
        </span>
      );
    }
    return (
      <button
        {...common}
        type="button"
        disabled={opts.disabled}
        onClick={opts.current ? undefined : () => onPageChange?.(target)}
      >
        {content}
      </button>
    );
  };

  if (variant === 'compact') {
    return (
      <nav aria-label="Pagination" {...rest} ref={ref} className={cx('jr-pagination', 'jr-pagination--compact', className)}>
        <ul className="jr-pagination-list">
          <li>{control(page - 1, <ChevronLeftIcon />, { label: 'Previous page', disabled: page <= 1, step: true })}</li>
          <li className="jr-pagination-status jr-tabular">
            Page {page} of {pageCount}
          </li>
          <li>{control(page + 1, <ChevronRightIcon />, { label: 'Next page', disabled: page >= pageCount, step: true })}</li>
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Pagination" {...rest} ref={ref} className={cx('jr-pagination', className)}>
      <ul className="jr-pagination-list">
        <li>{control(page - 1, <ChevronLeftIcon />, { label: 'Previous page', disabled: page <= 1, step: true })}</li>
        {paginationRange(page, pageCount, siblings).map((slot) =>
          typeof slot === 'number' ? (
            <li key={slot}>{control(slot, slot, { label: `Page ${slot}`, current: slot === page })}</li>
          ) : (
            <li key={slot} className="jr-page-gap" aria-hidden="true">
              …
            </li>
          ),
        )}
        <li>{control(page + 1, <ChevronRightIcon />, { label: 'Next page', disabled: page >= pageCount, step: true })}</li>
      </ul>
    </nav>
  );
});
