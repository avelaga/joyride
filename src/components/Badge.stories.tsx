import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from './Badge';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { children: 'New' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['neutral', 'success', 'warning', 'danger', 'info'] },
    variant: { control: 'inline-radio', options: ['outline', 'solid'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A status word in a square dotted box. In Halftone every tone is grayscale, so the word carries the meaning: write "Sold out", not a red dot. A future theme can colour the tones through the status roles.',
      },
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <Badge>Draft</Badge>
      <Badge tone="success">Shipped</Badge>
      <Badge tone="warning">Low stock</Badge>
      <Badge tone="danger">Sold out</Badge>
      <Badge tone="info">Preorder</Badge>
    </div>
  ),
};

/** Inverted, for the one badge that must stand out. */
export const Solid: Story = { args: { variant: 'solid', children: 'New drop' } };

/** A number inside a chip or button. Tabular, so it doesn't jitter as it changes. */
export const Count: Story = {
  render: () => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      Filters <Badge variant="count">{3}</Badge>
    </span>
  ),
};

/** Solid badges fill in their tone's colour. In Halftone every tone is the text colour; a theme gives them hues. */
export const SolidTones: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Badge variant="solid">Neutral</Badge>
      <Badge variant="solid" tone="success">Published</Badge>
      <Badge variant="solid" tone="warning">Private</Badge>
      <Badge variant="solid" tone="danger">Failed</Badge>
      <Badge variant="solid" tone="info">Draft</Badge>
    </div>
  ),
};
