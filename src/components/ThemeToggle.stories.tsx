import type { Meta, StoryObj } from '@storybook/react';
import { ThemeToggle } from './ThemeToggle';

const meta = {
  title: 'Components/ThemeToggle',
  component: ThemeToggle,
  parameters: {
    docs: {
      description: {
        component:
          'Switches the page between dark and light and remembers the choice (`useMode`). The icon shows where a click lands. In a real app, add `modeScript` to `<head>` so the stored mode applies before the first paint. In Storybook, the toolbar\'s Mode control sets the mode again on each story change.',
      },
    },
  },
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Cycles dark → light → auto (follow the system). */
export const WithAuto: Story = { args: { withAuto: true } };
