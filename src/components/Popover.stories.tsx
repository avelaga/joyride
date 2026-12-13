import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { Link } from './Link';
import { Popover } from './Popover';

const meta: Meta<typeof Popover> = {
  title: 'Components/Popover',
  component: Popover,
  args: {
    trigger: <Button>Size guide</Button>,
    title: 'Size guide',
    children: (
      <p className="jr-type-body" style={{ margin: 0 }}>
        Measured flat, armpit to armpit: S 50cm, M 53cm, L 56cm. Runs true to size.
      </p>
    ),
  },
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
  },
  decorators: [(Story) => <div style={{ minHeight: 240 }}>{Story()}</div>],
};

export default meta;
type Story = StoryObj<typeof Popover>;

export const SizeGuide: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

/** A short list of links. */
export const Share: Story = {
  args: {
    trigger: <Button>Share</Button>,
    title: 'Share',
    defaultOpen: true,
    children: (
      <div style={{ display: 'grid', gap: 8 }}>
        <Link href="#" external>
          Email
        </Link>
        <Link href="#" external>
          Instagram
        </Link>
        <Link href="#">Copy link</Link>
      </div>
    ),
  },
};
