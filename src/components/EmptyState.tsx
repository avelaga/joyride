import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** What's empty, plainly: "Your cart is empty". */
  title: ReactNode;
  /** One sentence on what goes here or what to do next. */
  description?: ReactNode;
  /** The way out, usually one Button. */
  action?: ReactNode;
  /** Adds the dotted outline, when it sits among other blocks. */
  outlined?: boolean;
  /** Heading level for the title. Default `h2`. */
  headingLevel?: 'h2' | 'h3' | 'h4';
  /**
   * One muted sentence and nothing else, for a short list or a table that came back
   * empty: "None found." The `title` is the sentence; `description` and `outlined` are ignored.
   */
  inline?: boolean;
}

/**
 * What a list, cart or search shows when there's nothing in it: a title, one plain
 * sentence and the way forward. Left-aligned like everything else; no illustration.
 *
 * @example
 * <EmptyState inline title="None found." />
 * <EmptyState title="Your cart is empty" description="Prints and shirts ship within a week of a drop."
 *   action={<Button href="/merch">Shop merch</Button>} />
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { title, description, action, outlined, inline, headingLevel: Heading = 'h2', className, ...rest },
  ref,
) {
  if (inline) {
    return (
      <div {...rest} ref={ref} className={cx('jr-empty', 'jr-empty--inline', className)}>
        <p className="jr-empty-description">{title}</p>
        {action != null && <div className="jr-empty-action">{action}</div>}
      </div>
    );
  }
  return (
    <div {...rest} ref={ref} className={cx('jr-empty', outlined && 'jr-empty--outlined', className)}>
      <Heading className="jr-empty-title jr-type-title">{title}</Heading>
      {description != null && <p className="jr-empty-description">{description}</p>}
      {action != null && <div className="jr-empty-action">{action}</div>}
    </div>
  );
});
