import type { Meta, StoryObj } from '@storybook/react';
import { formatMoney } from '../lib/format';
import { Delta } from './Delta';

const meta = {
  title: 'Components/Delta',
  component: Delta,
  args: { current: 2140, previous: 1980, comparedTo: 'last month' },
  parameters: {
    docs: {
      description: {
        component:
          'Direction is never colour alone: the arrow and the words carry it, and screen readers hear "up 8% from last month". `invert` flips which direction is good, not which way the arrow points.',
      },
    },
  },
} satisfies Meta<typeof Delta>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Income up: good. */
export const Up: Story = {};

/** Spending up: bad. */
export const UpInverted: Story = { args: { invert: true } };

/** Spending down: good. */
export const DownInverted: Story = { args: { current: 1720, invert: true } };

/** Within 2%: "≈ same", in the neutral colour. */
export const Same: Story = { args: { current: 1990, threshold: 0.02 } };

/** The difference in dollars instead of percent. */
export const Absolute: Story = { args: { mode: 'abs', format: (n: number) => formatMoney(n), invert: true } };
