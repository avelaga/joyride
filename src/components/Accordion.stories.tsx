import type { Meta, StoryObj } from '@storybook/react';
import { Accordion, AccordionItem } from './Accordion';

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  args: { type: 'single', collapsible: true },
  parameters: {
    docs: {
      description: {
        component:
          "A stack of title bars, each opening to its content. Drawn like the site's section title bars: a dotted rule on top and the title in the display face. The chevron turns when a bar opens.",
      },
    },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

const items = (
  <>
    <AccordionItem value="shipping" title="Shipping">
      Orders ship in 5–8 business days with standard shipping, or 2–3 with express.
    </AccordionItem>
    <AccordionItem value="returns" title="Returns">
      Unworn items can be returned within 30 days. Prints are made to order and can't be returned.
    </AccordionItem>
    <AccordionItem value="sizing" title="Sizing">
      Shirts run true to size. The size guide on each product lists chest and length in inches.
    </AccordionItem>
  </>
);

/** Merch FAQs. One open at a time. */
export const Single: Story = {
  render: () => (
    <Accordion type="single" collapsible defaultValue="shipping">
      {items}
    </Accordion>
  ),
};

/** Any number open at once. */
export const Multiple: Story = {
  render: () => (
    <Accordion type="multiple" defaultValue={['shipping', 'returns']}>
      {items}
    </Accordion>
  ),
};
