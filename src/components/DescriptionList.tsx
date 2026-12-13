import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface DescriptionItem {
  /** The name of the fact: "Camera". Set as a Label. */
  term: ReactNode;
  /** The fact: "Nikon FM2". Numbers line up in tabular figures. */
  details: ReactNode;
}

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement> {
  items: DescriptionItem[];
  /**
   * - `inline` (default): term on the left, value on the right of each row. For short facts.
   * - `stacked`: term above its value. For long values, or a narrow column.
   */
  layout?: 'inline' | 'stacked';
}

/**
 * Facts as name and value pairs, divided by soft dotted rules: a roll's camera and film, an
 * order's totals, a project's role and years. Real `<dl>` markup, so screen readers pair each
 * name with its value.
 *
 * @example
 * <DescriptionList items={[{ term: 'Camera', details: 'Nikon FM2' }, { term: 'Frames', details: 36 }]} />
 */
export const DescriptionList = forwardRef<HTMLDListElement, DescriptionListProps>(function DescriptionList(
  { items, layout = 'inline', className, ...rest },
  ref,
) {
  return (
    <dl {...rest} ref={ref} className={cx('jr-dl', `jr-dl--${layout}`, className)}>
      {items.map((item, i) => (
        <div key={i} className="jr-dl-row">
          <dt className="jr-label">{item.term}</dt>
          <dd className="jr-dl-details">{item.details}</dd>
        </div>
      ))}
    </dl>
  );
});
