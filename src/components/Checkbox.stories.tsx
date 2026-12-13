import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Checkbox } from './Checkbox';
import { TextField } from './TextField';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { label: 'Email me when the next drop ships' },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const WithHint: Story = { args: { hint: 'One email, no newsletter.' } };

/** A box standing for a partly checked group. */
export const Indeterminate: Story = { args: { checked: 'indeterminate', label: 'All sizes' } };

export const Disabled: Story = { args: { disabled: true, label: 'Gift wrap (not available for prints)' } };

/** A parent box that checks and unchecks its group, and shows a dash when only some are checked. */
export const Group: Story = {
  render: () => {
    const items = ['Photo prints', 'Shirts', 'Zines'];
    const [checked, setChecked] = useState<string[]>(['Shirts']);
    const all = checked.length === items.length ? true : checked.length === 0 ? false : 'indeterminate';
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Checkbox label="Everything" checked={all} onCheckedChange={(v) => setChecked(v === true ? items : [])} />
        <div style={{ display: 'grid', gap: 12, paddingLeft: 28 }}>
          {items.map((item) => (
            <Checkbox
              key={item}
              label={item}
              checked={checked.includes(item)}
              onCheckedChange={(v) => setChecked((c) => (v === true ? [...c, item] : c.filter((i) => i !== item)))}
            />
          ))}
        </div>
      </div>
    );
  },
};

/** Settings that only matter once the box is on, revealed under its label. */
export const WithDetails: Story = {
  args: {
    label: 'Schedule for later',
    details: <TextField label="Publish on" type="date" />,
  },
};
