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
}

/**
 * What a list, cart or search shows when there's nothing in it: a title, one plain
 * sentence and the way forward. Left-aligned like everything else; no illustration.
 *
 * @example
 * <EmptyState title="Your cart is empty" description="Prints and shirts ship within a week of a drop."
 *   action={<Button href="/merch">Shop merch</Button>} />
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { title, description, action, outlined, headingLevel: Heading = 'h2', className, ...rest },
  ref,
) {
  return (
    <div {...rest} ref={ref} className={cx('jr-empty', outlined && 'jr-empty--outlined', className)}>
      <Heading className="jr-empty-title jr-type-title">{title}</Heading>
      {description != null && <p className="jr-empty-description">{description}</p>}
      {action != null && <div className="jr-empty-action">{action}</div>}
    </div>
  );
});
