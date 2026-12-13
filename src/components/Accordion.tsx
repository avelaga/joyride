import * as RadixAccordion from '@radix-ui/react-accordion';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef, type ReactNode } from 'react';
import { cx } from '../utils';
import { ChevronDownIcon } from './Icon';

export type AccordionProps = ComponentPropsWithoutRef<typeof RadixAccordion.Root>;

/**
 * A stack of title bars, each opening to its content: FAQs, shipping and returns, credits.
 * `type="single"` keeps one open at a time (add `collapsible` to allow closing it);
 * `type="multiple"` lets any number stay open. Each bar is drawn like the site's section
 * title bars: a dotted rule on top, the title in the display face.
 *
 * @example
 * <Accordion type="single" collapsible>
 *   <AccordionItem value="shipping" title="Shipping">Orders ship in 5–8 business days.</AccordionItem>
 * </Accordion>
 */
export const Accordion = forwardRef<ElementRef<typeof RadixAccordion.Root>, AccordionProps>(function Accordion(
  { className, ...rest },
  ref,
) {
  return <RadixAccordion.Root {...(rest as AccordionProps)} ref={ref} className={cx('jr-accordion', className)} />;
});

export interface AccordionItemProps extends Omit<ComponentPropsWithoutRef<typeof RadixAccordion.Item>, 'title'> {
  /** Identifies the item; use it in `defaultValue` / `value` on Accordion. */
  value: string;
  /** The bar's title, in sentence case; CSS sets the capitals. */
  title: ReactNode;
  /** Heading level of the bar, to fit the page's outline. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** What the bar opens to. */
  children: ReactNode;
}

/** One title bar and its content. */
export const AccordionItem = forwardRef<ElementRef<typeof RadixAccordion.Item>, AccordionItemProps>(function AccordionItem(
  { title, headingLevel = 3, className, children, ...rest },
  ref,
) {
  const Heading = `h${headingLevel}` as const;
  return (
    <RadixAccordion.Item {...rest} ref={ref} className={cx('jr-accordion-item', className)}>
      <RadixAccordion.Header asChild>
        <Heading className="jr-accordion-heading">
          <RadixAccordion.Trigger className="jr-accordion-trigger">
            <span className="jr-accordion-title">{title}</span>
            <ChevronDownIcon className="jr-accordion-chevron" />
          </RadixAccordion.Trigger>
        </Heading>
      </RadixAccordion.Header>
      <RadixAccordion.Content className="jr-accordion-content">
        <div className="jr-accordion-body">{children}</div>
      </RadixAccordion.Content>
    </RadixAccordion.Item>
  );
});
