import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';
import { Progress } from './Spinner';

const meta = {
  title: 'Components/Progress',
  component: Progress,
  args: { label: 'Uploading', value: 40 },
  decorators: [(Story) => <div style={{ maxWidth: 460 }}>{Story()}</div>],
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A count is clearer than a percentage when the units mean something. */
export const WithCount: Story = { args: { value: 7, max: 12, valueLabel: '7 of 12 photos' } };

/** Unknown amount: a short block drifts back and forth; held still under reduced motion. */
export const Indeterminate: Story = { args: { value: undefined, label: 'Preparing download' } };

/** Live: fills over a few seconds. */
export const Live: Story = {
  render: (args) => {
    const [value, setValue] = useState(0);
    useEffect(() => {
      const id = setInterval(() => setValue((v) => (v >= 100 ? 0 : v + 10)), 800);
      return () => clearInterval(id);
    }, []);
    return <Progress {...args} value={value} />;
  },
};
