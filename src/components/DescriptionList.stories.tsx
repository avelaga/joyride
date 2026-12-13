import type { Meta, StoryObj } from '@storybook/react';
import { DescriptionList } from './DescriptionList';

const meta = {
  title: 'Components/DescriptionList',
  component: DescriptionList,
  args: {
    items: [
      { term: 'Camera', details: 'Nikon FM2' },
      { term: 'Film', details: 'Portra 400' },
      { term: 'Shot', details: 'March 2026' },
      { term: 'Frames', details: 36 },
    ],
  },
  argTypes: { layout: { control: 'inline-radio', options: ['inline', 'stacked'] } },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}>{Story()}</div>],
} satisfies Meta<typeof DescriptionList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A roll's facts: name on the left, value on the right. */
export const Inline: Story = {};

/** Long values, or a narrow column: the name above its value. */
export const Stacked: Story = {
  args: {
    layout: 'stacked',
    items: [
      { term: 'Notes', details: 'Pushed one stop. The last six frames are double exposures.' },
      { term: 'Lab', details: 'Developed at home' },
    ],
  },
};

/** Numbers line up in tabular figures. */
export const Totals: Story = {
  args: {
    items: [
      { term: 'Income', details: '$6,240.00' },
      { term: 'Spent', details: '$4,118.55' },
      { term: 'Saved', details: '$2,121.45' },
    ],
  },
};
