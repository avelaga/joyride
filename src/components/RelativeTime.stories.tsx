import type { Meta, StoryObj } from '@storybook/react';
import { RelativeTime } from './RelativeTime';

const now = Date.now();

const meta = {
  title: 'Components/RelativeTime',
  component: RelativeTime,
  args: { date: now - 3 * 60_000 },
  parameters: {
    docs: {
      description: {
        component: 'A moment in words, kept current on a tick. Hover for the full date. Past `maxDays`, it shows the date itself.',
      },
    },
  },
} satisfies Meta<typeof RelativeTime>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Spool's "Indexed 3 minutes ago". */
export const Past: Story = {
  render: (args) => (
    <span className="jr-type-label-mono">
      Indexed <RelativeTime {...args} />
    </span>
  ),
};

/** Dime's upcoming renewals. */
export const Future: Story = { args: { date: now + 12 * 86_400_000 } };

/** Older than `maxDays` (default 30): the date instead. */
export const LongAgo: Story = { args: { date: now - 90 * 86_400_000 } };
