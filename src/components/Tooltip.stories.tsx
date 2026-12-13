import type { Meta, StoryObj } from '@storybook/react';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icon';
import { IconButton } from './IconButton';
import { Tooltip } from './Tooltip';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  args: {
    content: 'Next photo',
    children: (
      <IconButton label="Next photo">
        <ChevronRightIcon />
      </IconButton>
    ),
  },
  argTypes: { side: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] } },
  decorators: [(Story) => <div style={{ padding: '56px 24px' }}>{Story()}</div>],
  parameters: {
    docs: {
      description: {
        component:
          'A few words on hover and keyboard focus, for controls whose icon is their only text. Inverted, the system\'s move for "this is on top". It repeats the control\'s label and never holds information found nowhere else, because touch screens can\'t hover.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

/** Hover or tab to the button. */
export const Default: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

/** A photo viewer's controls. */
export const Controls: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <Tooltip content="Previous photo">
        <IconButton label="Previous photo">
          <ChevronLeftIcon />
        </IconButton>
      </Tooltip>
      <Tooltip content="Next photo">
        <IconButton label="Next photo">
          <ChevronRightIcon />
        </IconButton>
      </Tooltip>
      <Tooltip content="Close" side="bottom">
        <IconButton label="Close">
          <CloseIcon />
        </IconButton>
      </Tooltip>
    </div>
  ),
};
