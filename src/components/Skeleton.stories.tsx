import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton } from './Skeleton';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  args: { ratio: '3 / 2', label: 'Photo' },
  decorators: [(Story) => <div style={{ maxWidth: 560 }}>{Story()}</div>],
  parameters: {
    docs: {
      description: {
        component:
          'A still frame in the faint dotted line, at the final size of what will load, so nothing jumps when it arrives. Not a shimmer: motion is for state and guidance, and a placeholder is neither. Put aria-busy="true" on the loading region; the frame itself is hidden from screen readers.',
      },
    },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Media: Story = {};

/** A card while its content loads. */
export const CardPlaceholder: Story = {
  render: () => (
    <div aria-busy="true" style={{ display: 'grid', gap: 12 }}>
      <Skeleton height={60} />
      <Skeleton ratio="3 / 2" label="Photo" />
      <Skeleton height={48} width="70%" />
    </div>
  ),
};
