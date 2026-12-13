import type { Meta, StoryObj } from '@storybook/react';
import { formatMoney, formatPercent } from '../lib/format';
import { Delta } from './Delta';
import { Meter } from './Meter';
import { Stat, StatGroup } from './Stat';

const meta = {
  title: 'Components/Stat',
  component: Stat,
  args: { label: 'Spent', value: '$2,140' },
  parameters: {
    docs: {
      description: {
        component:
          'One number that matters: label, value, change, context. Spending uses `invert` on its Delta, because up is bad there; the arrow still points the way the number moved.',
      },
    },
  },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    delta: <Delta current={2140} previous={1980} invert comparedTo="last month" />,
    sub: 'vs $1,980 in April',
  },
};

/** A month at a glance, as on Dime's month view. */
export const Group: Story = {
  render: () => (
    <StatGroup>
      <Stat
        label="Spent"
        value={formatMoney(2140)}
        delta={<Delta current={2140} previous={1980} invert comparedTo="last month" />}
        sub="vs $1,980 in April"
      />
      <Stat
        label="Saved"
        value={formatMoney(1310)}
        delta={<Delta current={1310} previous={1460} comparedTo="last month" />}
        sub="after rent and transfers"
      />
      <Stat
        label="Savings rate"
        value={formatPercent(0.38)}
        delta={<Delta current={0.38} previous={0.375} threshold={0.02} comparedTo="last month" />}
        sub="of take-home pay"
      />
    </StatGroup>
  ),
};

/** With progress toward a goal. */
export const WithProgress: Story = {
  args: {
    label: 'Toward FIRE number',
    value: formatMoney(214000, { compact: true }),
    sub: '29% of $750k · about 11 yr 4 mo to go',
    progress: <Meter value={214000} max={750000} label="Progress toward FIRE number" valueText="29%" />,
  },
};
