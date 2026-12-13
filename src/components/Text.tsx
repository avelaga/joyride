import { Children, forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface LabelProps extends HTMLAttributes<HTMLElement> {
  /** Element to render. Default `span`; use `h2` or `h3` when the label heads a section. */
  as?: ElementType;
  /** `muted` (default), or `text` for a label that is itself the content. */
  tone?: 'muted' | 'text';
  /** Written in sentence case; CSS sets the capitals. */
  children: ReactNode;
}

/**
 * Names a group of content in quiet spaced capitals: "Featured work", "Selected credits".
 * Say what the content is, never where it sits: no numbered chapters.
 */
export const Label = forwardRef<HTMLElement, LabelProps>(function Label(
  { as: Component = 'span', tone = 'muted', className, children, ...rest },
  ref,
) {
  return (
    <Component {...rest} ref={ref} className={cx('jr-label', tone === 'text' && 'jr-label--text', className)}>
      {children}
    </Component>
  );
});

export interface MetaLineProps extends HTMLAttributes<HTMLSpanElement> {
  /** One child per item. The faint · separators are added between them. A `Marker` can be an item. */
  children: ReactNode;
}

/**
 * A title's type and year as one quiet line: "Photo · 2018–19". Never in boxes or pills,
 * which read as buttons.
 */
export const MetaLine = forwardRef<HTMLSpanElement, MetaLineProps>(function MetaLine(
  { className, children, ...rest },
  ref,
) {
  const items = Children.toArray(children);
  return (
    <span {...rest} ref={ref} className={cx('jr-meta', className)}>
      {items.map((item, i) => (
        <span key={i} style={{ display: 'contents' }}>
          {i > 0 && (
            <span className="jr-meta-sep" aria-hidden="true">
              ·
            </span>
          )}
          <span>{item}</span>
        </span>
      ))}
    </span>
  );
});

export interface MarkerProps extends HTMLAttributes<HTMLSpanElement> {
  /** One word. */
  children: ReactNode;
}

/**
 * A white word with a dot, "● Client": the one fact about a piece that matters most,
 * without changing its shape. Client work only, today.
 */
export const Marker = forwardRef<HTMLSpanElement, MarkerProps>(function Marker({ className, children, ...rest }, ref) {
  return (
    <span {...rest} ref={ref} className={cx('jr-marker', className)}>
      {children}
    </span>
  );
});
