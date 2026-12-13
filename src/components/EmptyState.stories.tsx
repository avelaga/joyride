import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  args: {
    title: 'Your cart is empty',
    description: 'Prints and shirts ship within a week of a drop.',
    action: <Button href="#">Shop merch</Button>,
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Among other blocks, with the dotted outline. */
export const Outlined: Story = { args: { outlined: true } };

/** No results: say what was searched and what to try. */
export const NoResults: Story = {
  args: {
    title: 'Nothing matches “polaroid”',
    description: 'Try a project name, like Miami Vice or User Void.',
    action: undefined,
  },
};

/** One muted sentence, for a short list or a table that came back empty. */
export const Inline: Story = { args: { inline: true, title: 'None found.' } };
