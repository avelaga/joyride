import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { months } from '../stories/dimeData';
import { formatMonth } from '../lib/format';
import { PeriodStepper } from './PeriodStepper';
import { Select } from './Select';

const meta = {
  title: 'Components/PeriodStepper',
  component: PeriodStepper,
  args: { children: "May '26", onPrevious: () => {}, hasNext: false },
} satisfies Meta<typeof PeriodStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At the latest month: next is disabled. */
export const Label: Story = {};

/** With a Select in the middle to jump further, as on Dime's month view. */
export const WithSelect: Story = {
  render: () => {
    const list = months.map((m) => String(m.month));
    const [index, setIndex] = useState(list.length - 1);
    return (
      <PeriodStepper
        onPrevious={() => setIndex((i) => i - 1)}
        onNext={() => setIndex((i) => i + 1)}
        hasPrevious={index > 0}
        hasNext={index < list.length - 1}
      >
        <Select
          label="Month"
          size="small"
          value={list[index]}
          onValueChange={(v) => setIndex(list.indexOf(v))}
          options={[...list].reverse().map((m) => ({ value: m, label: formatMonth(m) }))}
        />
      </PeriodStepper>
    );
  },
};
