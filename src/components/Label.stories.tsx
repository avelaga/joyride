import type { Meta, StoryObj } from '@storybook/react';
import { Label } from './Text';

const meta = {
  title: 'Components/Label',
  component: Label,
  args: { children: 'Featured work' },
  argTypes: { tone: { control: 'inline-radio', options: ['muted', 'text'] } },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Muted: Story = {};

/** For a label that is itself the content. */
export const Text: Story = { args: { tone: 'text', children: 'Selected credits' } };

/** Heading a section. */
export const AsHeading: Story = { args: { as: 'h2', style: { margin: 0 } } };
