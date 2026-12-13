import type { Meta, StoryObj } from '@storybook/react';
import { categories, months } from '../stories/dimeData';
import { formatMoney } from '../lib/format';
import { Legend, Swatch } from './Legend';

const meta = {
  title: 'Components/Legend',
  component: Legend,
  args: {
    items: categories.map((c, i) => ({ label: c.label, tone: c.tone ?? ((i + 1) as 1) })),
  },
} satisfies Meta<typeof Legend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** With each series' total, in tabular figures. */
export const WithValues: Story = {
  args: {
    items: categories.map((c, i) => ({
      label: c.label,
      tone: c.tone ?? ((i + 1) as 1),
      value: formatMoney(months.reduce((s, m) => s + Number(m[c.key]), 0)),
    })),
  },
};

/** The eight series colours. In Halftone they're grays; a theme may give them hues. */
export const Swatches: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      {([1, 2, 3, 4, 5, 6, 7, 8, 'other'] as const).map((t) => (
        <Swatch key={t} tone={t} style={{ width: 24, height: 24 }} />
      ))}
    </div>
  ),
};
