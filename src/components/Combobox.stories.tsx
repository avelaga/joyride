import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Combobox, type ComboboxOption } from './Combobox';

const categories: ComboboxOption[] = [
  ['Groceries', 'Food'],
  ['Dining out', 'Food'],
  ['Coffee', 'Food'],
  ['Gas', 'Transport'],
  ['Parking', 'Transport'],
  ['Rideshare', 'Transport'],
  ['Public transit', 'Transport'],
  ['Rent', 'Home'],
  ['Utilities', 'Home'],
  ['Internet', 'Home'],
  ['Furniture', 'Home'],
  ['Streaming', 'Subscriptions'],
  ['Software', 'Subscriptions'],
  ['Music', 'Subscriptions'],
  ['Film and processing', 'Hobbies'],
  ['Camera gear', 'Hobbies'],
  ['Car parts', 'Hobbies'],
  ['Flights', 'Travel'],
  ['Hotels', 'Travel'],
  ['Pharmacy', 'Health'],
  ['Gym', 'Health'],
].map(([label, group]) => ({ value: label.toLowerCase().replace(/\s+/g, '-'), label, group }));

const meta = {
  title: 'Components/Combobox',
  component: Combobox,
  args: { label: 'Category', placeholder: 'Search categories', options: categories },
  decorators: [(Story) => <div style={{ maxWidth: 420, minHeight: 420 }}>{Story()}</div>],
  parameters: {
    docs: {
      description: {
        component:
          'A select you can type into, for long lists. Typing filters anywhere in the label, arrow keys move, Enter chooses, Escape puts the field back. Under a dozen options, a Select is simpler.',
      },
    },
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Controlled, as a form would use it. */
export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = useState<string | null>('coffee');
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Combobox {...args} value={value} onChange={setValue} />
        <span className="jr-type-label-mono">value: {value ?? 'null'}</span>
      </div>
    );
  },
};

export const WithError: Story = { args: { error: 'Choose a category before saving.' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: 'rent' } };
