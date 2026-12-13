import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { Divider } from './Layout';
import { Marker, MetaLine } from './Text';

const meta = {
  title: 'Components/MetaLine',
  component: MetaLine,
  args: { children: ['Photo', '2018–19'] },
} satisfies Meta<typeof MetaLine>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

function Bar({ title, meta }: { title: string; meta: ReactNode }) {
  return (
    <div>
      <Divider />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24, height: 'var(--jr-space-bar)' }}>
        <span className="jr-type-title">{title}</span>
        {meta}
      </div>
    </div>
  );
}

/** At the right end of a title bar, as on the home cards. */
export const InTitleBars: Story = {
  render: () => (
    <div>
      <Bar title="Miami Vice Fever Dream" meta={<MetaLine>Photo{'2018–19'}</MetaLine>} />
      <Bar title="YouTube" meta={<MetaLine>Video{'2025–now'}</MetaLine>} />
      <Bar title="Track Dog Racing" meta={<Marker>Client</Marker>} />
    </div>
  ),
};
