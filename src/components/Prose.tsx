import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface ProseProps extends HTMLAttributes<HTMLElement> {
  /** Element to render. Default `div`; use `article` for a whole post. */
  as?: ElementType;
  /**
   * The content. Either React children, or rendered HTML from a CMS or Markdown via
   * `dangerouslySetInnerHTML` (sanitise it first if anyone but you writes it).
   */
  children?: ReactNode;
}

/**
 * Styles long-form content you don't control the markup of: a blog post from a CMS,
 * rendered Markdown, the inside of a rich-text editor. Headings in the display face,
 * paragraphs in body text at a readable measure, and every rule, quote, code block and
 * table drawn with the system's one dotted line.
 *
 * Put it around the content, not around the page: it sets the measure (about 68
 * characters) and the rhythm between blocks.
 *
 * @example
 * <Prose as="article" dangerouslySetInnerHTML={{ __html: post.html }} />
 */
export const Prose = forwardRef<HTMLElement, ProseProps>(function Prose(
  { as: Component = 'div', className, children, ...rest },
  ref,
) {
  return (
    <Component {...rest} ref={ref} className={cx('jr-prose', className)}>
      {children}
    </Component>
  );
});
