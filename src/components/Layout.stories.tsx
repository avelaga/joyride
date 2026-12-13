import type { Meta, StoryObj } from '@storybook/react';
import { Divider } from './Layout';
import { Label } from './Text';

const meta = {
  title: 'Components/Divider',
  component: Divider,
  argTypes: { strength: { control: 'inline-radio', options: ['default', 'soft'] } },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Soft rules between rows inside an outlined box, so they don't compete with the outline. */
export const SoftInsideABox: Story = {
  render: () => (
    <div className="jr-panel jr-panel--outlined" style={{ maxWidth: 420, paddingBlock: 6 }}>
      {[
        ['Started', '2025'],
        ['Stack', 'React, Storybook'],
        ['Components', '80+'],
      ].map(([k, v], i) => (
        <div key={k}>
          {i > 0 && <Divider strength="soft" />}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
            <Label>{k}</Label>
            <span>{v}</span>
          </div>
        </div>
      ))}
    </div>
  ),
};
