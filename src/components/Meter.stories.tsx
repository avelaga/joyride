import type { Meta, StoryObj } from '@storybook/react';
import { categories, months } from '../stories/dimeData';
import { formatMoney } from '../lib/format';
import { Delta } from './Delta';
import { Meter } from './Meter';
import { Table } from './Table';

const meta = {
  title: 'Components/Meter',
  component: Meter,
  args: { value: 412, max: 980, label: 'Groceries, against the largest category', children: '$412' },
  argTypes: { tone: { control: 'select', options: ['text', 'muted', 1, 2, 3, 4, 5, 6, 7, 8] } },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}>{Story()}</div>],
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Coloured like the category's series, to match a chart beside it. */
export const SeriesTone: Story = { args: { tone: 2 } };

/** In a table: each category's bar sized against the largest, as on Dime's month view. */
export const InATable: Story = {
  decorators: [(Story) => <div style={{ maxWidth: 720 }}>{Story()}</div>],
  render: () => {
    const april = months[10];
    const may = months[11];
    const max = Math.max(...categories.map((c) => Number(april[c.key])));
    return (
      <Table
        caption="April by category"
        rowKey="category"
        columns={[
          { key: 'category', header: 'Category' },
          { key: 'share', header: 'Share', width: '40%' },
          { key: 'amount', header: 'Amount', numeric: true },
          { key: 'change', header: 'vs May', numeric: true },
        ]}
        rows={categories.map((c, i) => ({
          category: c.label,
          share: (
            <Meter
              value={Number(april[c.key])}
              max={max}
              tone={c.tone === 'other' ? 'muted' : ((i + 1) as 1)}
              label={`${c.label}, against the largest category`}
            />
          ),
          amount: formatMoney(Number(april[c.key])),
          change: <Delta current={Number(may[c.key])} previous={Number(april[c.key])} invert comparedTo="April" />,
        }))}
      />
    );
  },
};
