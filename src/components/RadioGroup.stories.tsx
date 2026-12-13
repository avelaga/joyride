import type { Meta, StoryObj } from '@storybook/react';
import { RadioGroup } from './RadioGroup';
import { Grid2Icon, Grid3Icon, Grid4Icon } from './Icon';

const meta = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  args: {
    label: 'Shipping',
    defaultValue: 'standard',
    options: [
      { value: 'standard', label: 'Standard', hint: '5–8 business days' },
      { value: 'express', label: 'Express', hint: '2–3 business days' },
      { value: 'pickup', label: 'Local pickup', disabled: true, hint: 'Not available this drop' },
    ],
  },
  argTypes: { variant: { control: 'inline-radio', options: ['list', 'segmented'] } },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Options that need words. The chosen box holds the system's one round shape, the dot. */
export const List: Story = {};

/** The merch size picker. The chosen size inverts; a sold-out size is struck through. */
export const Segmented: Story = {
  args: {
    label: 'Size',
    variant: 'segmented',
    defaultValue: 'm',
    options: [
      { value: 's', label: 'S' },
      { value: 'm', label: 'M' },
      { value: 'l', label: 'L' },
      { value: 'xl', label: 'XL', disabled: true },
    ],
    hint: 'XL is sold out.',
  },
};

/** Icons only, named by their labels: a density switch. */
export const IconOnly: Story = {
  args: {
    label: 'Tile size',
    variant: 'segmented',
    iconOnly: true,
    size: 'small',
    defaultValue: '3',
    options: [
      { value: '2', label: 'Large tiles', icon: <Grid2Icon /> },
      { value: '3', label: 'Medium tiles', icon: <Grid3Icon /> },
      { value: '4', label: 'Small tiles', icon: <Grid4Icon /> },
    ],
  },
};

/** A whole group locked, once a choice can't change: the editor mode after a post exists. Dimmed, not struck through: nothing is sold out. */
export const Locked: Story = {
  args: {
    label: 'Editor',
    variant: 'segmented',
    disabled: true,
    defaultValue: 'rich',
    hint: 'Set when the post was created.',
    options: [
      { value: 'rich', label: 'Rich text' },
      { value: 'html', label: 'HTML' },
    ],
  },
};
