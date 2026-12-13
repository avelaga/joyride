import type { Meta, StoryObj } from '@storybook/react';
import { Panel } from './Layout';
import { Label } from './Text';

const meta = {
  title: 'Components/Panel',
  component: Panel,
  args: {
    children: (
      <p className="jr-type-body-long" style={{ margin: 0, color: 'var(--jr-color-text-body)' }}>
        The page colour hides the dot grid behind the words.
      </p>
    ),
  },
  decorators: [(Story) => <div style={{ paddingLeft: 24, maxWidth: 560 }}>{Story()}</div>],
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};

/** The padding is pulled back on the left, so the text keeps the page's one left edge. */
export const Flush: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <Label>Featured work</Label>
      <Panel {...args} flush />
      <Label>One left edge</Label>
    </div>
  ),
};

/** Only when it sits beside or among other blocks. A lone panel has nothing to be separated from. */
export const Outlined: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Panel outlined>
        <Label>Role</Label>
        <p style={{ margin: '8px 0 0' }}>Design and build</p>
      </Panel>
      <Panel outlined>
        <Label>Years</Label>
        <p style={{ margin: '8px 0 0' }}>2025–now</p>
      </Panel>
    </div>
  ),
};
