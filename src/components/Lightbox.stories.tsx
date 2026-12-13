import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { placeholderImage } from '../stories/placeholderImage';
import { Button } from './Button';
import { DownloadIcon, StarIcon } from './Icon';
import { IconButton } from './IconButton';
import { Lightbox, type LightboxItem } from './Lightbox';

const shapes: [number, number][] = [
  [1500, 1000],
  [1000, 1500],
  [1500, 1000],
  [1200, 1200],
  [1500, 1000],
  [1000, 1500],
];

const frames: LightboxItem[] = shapes.map(([w, h], i) => ({
  src: placeholderImage(i + 11, w, h),
  lowSrc: placeholderImage(i + 11, Math.round(w / 10), Math.round(h / 10)),
  alt: `Frame ${i + 12} of a roll`,
  width: w,
  height: h,
  caption: `Frame ${i + 12}`,
  meta: 'Portra 400 · 35mm',
}));

const meta = {
  title: 'Components/Lightbox',
  component: Lightbox,
  parameters: {
    docs: {
      description: {
        component:
          'A full-screen photo viewer: the page colour fills the screen and the photo sits in it, whole. The small version shows at once and the full one fades in over it. Keys: ← → (or k j) step, Escape closes, i hides the caption bar. On touch, swipe sideways to step and down to close. The Lightbox keeps no URL state: sync `?photo=` in `onIndexChange`.',
      },
    },
  },
} satisfies Meta<typeof Lightbox>;

export default meta;

/** Open it, then try the arrow keys, i, and Escape. */
export const Default: StoryObj = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);
    return (
      <>
        <Button
          variant="primary"
          onClick={() => {
            setIndex(0);
            setOpen(true);
          }}
        >
          View the roll
        </Button>
        <Lightbox
          items={frames}
          index={index}
          onIndexChange={setIndex}
          open={open}
          onOpenChange={setOpen}
          renderActions={() => (
            <>
              <IconButton label="Favourite">
                <StarIcon />
              </IconButton>
              <IconButton label="Download original">
                <DownloadIcon />
              </IconButton>
            </>
          )}
        />
      </>
    );
  },
};
