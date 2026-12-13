import type { Meta, StoryObj } from '@storybook/react';
import { Select } from './Select';

const countries = [
  { value: 'us', label: 'United States' },
  { value: 'ca', label: 'Canada' },
  { value: 'gb', label: 'United Kingdom' },
  { value: 'de', label: 'Germany' },
  { value: 'jp', label: 'Japan' },
  { value: 'in', label: 'India' },
  { value: 'au', label: 'Australia', disabled: true },
];

const meta = {
  title: 'Components/Select',
  component: Select,
  args: { label: 'Ship to', placeholder: 'Choose a country', options: countries },
  decorators: [(Story) => <div style={{ maxWidth: 460, minHeight: 360 }}>{Story()}</div>],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Chosen: Story = { args: { defaultValue: 'jp' } };

export const WithHint: Story = { args: { hint: 'Australia is paused while customs rules change.' } };

export const Error: Story = { args: { error: 'Choose where to ship before paying.' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: 'us' } };

/** Open, to show the list: the highlighted option inverts, the chosen one is ticked, unavailable ones are struck through. */
export const Open: Story = { args: { defaultOpen: true, defaultValue: 'gb' } };
