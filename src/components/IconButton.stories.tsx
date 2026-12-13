import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlusIcon, TrashIcon } from './Icon';
import { IconButton } from './IconButton';

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  args: { label: 'Close', children: <CloseIcon /> },
  argTypes: {
    variant: { control: 'inline-radio', options: ['secondary', 'primary'] },
    size: { control: 'inline-radio', options: ['small', 'default', 'large'] },
    tone: { control: 'inline-radio', options: ['default', 'danger'] },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Primary: Story = { args: { variant: 'primary', label: 'Add', children: <PlusIcon /> } };

/** Previous and next, as on a photo viewer. */
export const Pair: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <IconButton label="Previous photo">
        <ChevronLeftIcon />
      </IconButton>
      <IconButton label="Next photo">
        <ChevronRightIcon />
      </IconButton>
    </div>
  ),
};

/** Exactly Button's height at both sizes, so they line up in a row. */
export const BesideButtons: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'start' }}>
        <Button variant="primary">Add to cart</Button>
        <IconButton label="Add one more">
          <PlusIcon />
        </IconButton>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'start' }}>
        <Button size="large">Back to cart</Button>
        <IconButton variant="primary" size="large" label="Next step">
          <ArrowRightIcon />
        </IconButton>
      </div>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };

/** Small, for toolbars and table rows. */
export const Small: Story = { args: { size: 'small', label: 'Delete', tone: 'danger', children: <TrashIcon size="sm" /> } };

/** The label shows as a tooltip on hover and keyboard focus. Turn it off where the meaning is plain and the tooltip would get in the way. */
export const WithoutTooltip: Story = { args: { tooltip: false } };
