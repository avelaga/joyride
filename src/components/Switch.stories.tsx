import type { Meta, StoryObj } from '@storybook/react';
import { Switch } from './Switch';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: { label: 'Autoplay video' },
  parameters: {
    docs: {
      description: {
        component:
          'For a setting that takes effect the moment it changes. When the choice is applied only on submit, use a Checkbox: a switch promises an immediate result.',
      },
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};

export const On: Story = { args: { defaultChecked: true } };

export const WithHint: Story = { args: { hint: 'Clips play muted until you turn sound on.' } };

export const Disabled: Story = { args: { disabled: true, label: 'Reduce motion', hint: 'Set by your system.' } };
