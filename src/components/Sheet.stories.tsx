import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { DialogClose, Sheet } from './Dialog';
import { Divider } from './Layout';
import { Label } from './Text';

function CartItems() {
  const items = [
    ['Print, 8×10', 'Qty 1', '$40'],
    ['Shirt, M', 'Qty 1', '$32'],
  ];
  return (
    <div style={{ display: 'grid' }}>
      {items.map(([name, qty, price], i) => (
        <div key={name}>
          {i > 0 && <Divider strength="soft" />}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '12px 0' }}>
            <div style={{ display: 'grid', gap: 2 }}>
              <span>{name}</span>
              <Label>{qty}</Label>
            </div>
            <span>{price}</span>
          </div>
        </div>
      ))}
      <Divider />
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
        <Label tone="text">Subtotal</Label>
        <span>$72</span>
      </div>
    </div>
  );
}

const meta: Meta<typeof Sheet> = {
  title: 'Components/Sheet',
  component: Sheet,
  args: {
    title: 'Cart',
    trigger: <Button>Cart (2)</Button>,
    children: <CartItems />,
    actions: (
      <>
        <DialogClose asChild>
          <Button>Keep shopping</Button>
        </DialogClose>
        <Button variant="primary">Check out</Button>
      </>
    ),
  },
  argTypes: { side: { control: 'inline-radio', options: ['right', 'left', 'bottom'] } },
  parameters: {
    docs: {
      description: {
        component:
          'A Dialog that slides in from an edge and runs its full length: the cart, a filter panel. It behaves like a Dialog: focus is held, Escape closes it, and focus returns to the trigger. It slides in and settles; under reduced motion it simply appears.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Sheet>;

/** The cart, from the right. */
export const Right: Story = {};

export const Left: Story = { args: { side: 'left', title: 'Filter', children: <p className="jr-type-body-long" style={{ margin: 0 }}>Filters go here.</p>, actions: undefined, trigger: <Button>Filter</Button> } };

/** From the bottom, for phones. Capped at 85% of the screen height. */
export const Bottom: Story = { args: { side: 'bottom' } };
