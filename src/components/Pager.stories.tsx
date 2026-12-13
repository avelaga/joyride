import type { Meta, StoryObj } from '@storybook/react';
import { Pager } from './Pager';

const meta = {
  title: 'Components/Pager',
  component: Pager,
  args: {
    label: 'Rolls',
    prev: { label: 'Roll 41', title: 'Portra 400', href: '#' },
    next: { label: 'Roll 43', title: 'HP5 at 1600', href: '#' },
  },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}>{Story()}</div>],
  parameters: {
    docs: {
      description: {
        component: 'Previous and next, with names, for a sequence read one at a time. For numbered pages of a list, use Pagination.',
      },
    },
  },
} satisfies Meta<typeof Pager>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Rolls: Story = {};

/** The first roll: no previous, so that side stays empty and Next keeps its place on the right. */
export const AtTheStart: Story = { args: { prev: undefined } };

export const Posts: Story = {
  args: {
    label: 'Posts',
    prev: { label: 'Older', title: 'Developing at home', href: '#' },
    next: { label: 'Newer', title: 'Night drives', href: '#' },
  },
};
