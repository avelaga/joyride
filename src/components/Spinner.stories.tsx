import type { Meta, StoryObj } from '@storybook/react';
import { Spinner } from './Spinner';

const meta = {
  title: 'Components/Spinner',
  component: Spinner,
  args: { label: 'Loading photos' },
  parameters: {
    docs: {
      description: {
        component:
          'Three small squares, the meta line\'s · made square, light up one after another, a step every 0.7s. Calm on purpose: a fast spinner reads as anxiety. Under reduced motion the squares hold still and the words show instead. Use Progress when the amount done is known.',
      },
    },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The label is hidden but announced. */
export const Default: Story = {};

export const WithLabel: Story = { args: { showLabel: true, label: 'Sending' } };
