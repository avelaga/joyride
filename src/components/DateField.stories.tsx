import type { Meta, StoryObj } from '@storybook/react';
import { DateField, DateRangeField, MonthField } from './DateField';

const meta = {
  title: 'Components/DateField',
  component: DateField,
  args: { label: 'Paid on', defaultValue: '2026-05-14' },
  decorators: [(Story) => <div style={{ maxWidth: 460 }}>{Story()}</div>],
  parameters: {
    docs: {
      description: {
        component:
          "The browser's own date and month pickers, dressed as a TextField. Native pickers are keyboard- and screen-reader-ready everywhere, and open the system wheel on phones. Values are ISO strings.",
      },
    },
  },
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Date: Story = {};

export const WithBounds: Story = { args: { min: '2026-01-01', max: '2026-05-31', hint: 'Within this year’s statements.' } };

export const Error: Story = { args: { error: 'Choose a date on or after the account was opened.' } };

export const Month: Story = { render: () => <MonthField label="Statement month" defaultValue="2026-05" /> };

/** A from/until pair. When the end comes first, the end field says so. */
export const Range: Story = {
  render: () => <DateRangeField label="Period" type="month" defaultValue={{ from: '2026-03', until: '2026-01' }} hint="Months are inclusive." />,
};
