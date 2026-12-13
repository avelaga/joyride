import type { Meta, StoryObj } from '@storybook/react';
import { FloatingAction } from './FloatingAction';
import { ArrowUpIcon } from './Icon';

const meta = {
  title: 'Components/FloatingAction',
  component: FloatingAction,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A pill that floats at the bottom of the window once you scroll past `threshold`, for the one action you want from anywhere on a long page: back to the top. It fades in and out, and while hidden it can’t be focused or clicked.',
      },
    },
  },
} satisfies Meta<typeof FloatingAction>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Scroll down: the pill appears after 300px and takes you back up. */
export const BackToTop: Story = {
  args: { threshold: 300 },
  render: (args) => (
    <div style={{ padding: 24 }}>
      {Array.from({ length: 40 }, (_, i) => (
        <p key={i} className="jr-type-body-long" style={{ margin: '0 0 24px', maxWidth: 620, color: 'var(--jr-color-text-muted)' }}>
          Roll {44 - Math.floor(i / 10)}, frame {(i % 10) + 1}.
        </p>
      ))}
      <FloatingAction {...args} />
    </div>
  ),
};

/** Say what's in force, so the pill doubles as a reminder. */
export const WithFilters: Story = {
  args: { visible: true, position: 'center' },
  render: (args) => (
    <div style={{ height: 200 }}>
      <FloatingAction {...args}>
        <ArrowUpIcon /> Top · 3 filters
      </FloatingAction>
    </div>
  ),
};
