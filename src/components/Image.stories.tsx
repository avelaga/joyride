import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { placeholderImage } from '../stories/placeholderImage';
import { Button } from './Button';
import { Image } from './Image';

const meta = {
  title: 'Components/Image',
  component: Image,
  args: { src: placeholderImage(4), alt: 'Placeholder photo' },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}>{Story()}</div>],
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Fades in over 1s once loaded. */
export const Default: Story = {};

/** Cropped to a shape. `focus` keeps a part of the photo in frame. */
export const Cropped: Story = { args: { ratio: '4 / 5', focus: '30% 50%', style: { maxWidth: 360 } } };

/** The first photo on a page: no fade, loads at once at high priority. */
export const Priority: Story = { args: { priority: true, ratio: '3 / 2' } };

/** Reload to watch the fade: each press loads a new photo. */
export const WatchTheFade: Story = {
  render: (args) => {
    const [seed, setSeed] = useState(1);
    return (
      <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
        <Button onClick={() => setSeed((s) => s + 1)}>Load another</Button>
        <Image key={seed} {...args} src={placeholderImage(seed + 20)} ratio="3 / 2" />
      </div>
    );
  },
};
