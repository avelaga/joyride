import type { Meta, StoryObj } from '@storybook/react';
import { useMemo, useState } from 'react';
import { placeholderImage } from '../stories/placeholderImage';
import { JustifiedGallery, type GalleryDensity, type GalleryId, type GallerySection } from './Gallery';
import { Grid2Icon, Grid3Icon, Grid4Icon, LockIcon, StarFilledIcon } from './Icon';
import { Lightbox } from './Lightbox';
import { RadioGroup } from './RadioGroup';
import { MetaLine } from './Text';

// 300 frames in four rolls, with the mix of shapes a film archive has
const SHAPES: [number, number][] = [
  [1500, 1000],
  [1500, 1000],
  [1000, 1500],
  [1200, 1200],
  [1500, 1000],
  [1400, 1100],
  [1000, 1500],
];
const GRAYS = ['#2a2a2a', '#353535', '#202020', '#3f3f3f', '#2f2f2f'];

function makeRolls(): GallerySection[] {
  const rolls = [
    { roll: 44, film: 'HP5 Plus', count: 70 },
    { roll: 43, film: 'Portra 400', count: 90 },
    { roll: 42, film: 'Ektar 100', count: 64 },
    { roll: 41, film: 'Tri-X 400', count: 76 },
  ];
  let n = 0;
  return rolls.map((r) => ({
    id: `roll-${r.roll}`,
    header: (
      <>
        <span className="jr-type-title">Roll {r.roll}</span>
        <MetaLine>
          {r.film}
          {`${r.count} frames`}
        </MetaLine>
      </>
    ),
    items: Array.from({ length: r.count }, (_, i) => {
      const [w, h] = SHAPES[(n + i) % SHAPES.length];
      const seed = ++n;
      // Small placeholders keep 300 inline SVGs light in the browser
      return {
        id: `r${r.roll}-${i + 1}`,
        src: placeholderImage(seed, Math.round(w / 5), Math.round(h / 5)),
        width: w,
        height: h,
        alt: `Roll ${r.roll}, frame ${i + 1}`,
        placeholder: GRAYS[seed % GRAYS.length],
      };
    }),
  }));
}

const meta = {
  title: 'Components/JustifiedGallery',
  component: JustifiedGallery,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A photo archive in justified rows: every photo uncropped, every row the full width. Only the rows near the window render, so thousands of photos scroll lightly. Section headers pin to the top while you scroll through their rows. Tiles fade in over a placeholder colour.',
      },
    },
  },
} satisfies Meta<typeof JustifiedGallery>;

export default meta;

const densityOptions = [
  { value: 'compact', label: 'Small', icon: <Grid4Icon /> },
  { value: 'default', label: 'Medium', icon: <Grid3Icon /> },
  { value: 'large', label: 'Large', icon: <Grid2Icon /> },
];

/** 300 frames in four rolls. Switch the density, and click a frame to open it in the Lightbox. */
export const Archive: StoryObj = {
  render: () => {
    const sections = useMemo(makeRolls, []);
    const flat = useMemo(() => sections.flatMap((s) => s.items), [sections]);
    const [density, setDensity] = useState<GalleryDensity>('default');
    const [index, setIndex] = useState<number | null>(null);
    return (
      <div style={{ padding: '24px 16px' }}>
        <div style={{ marginBottom: 24 }}>
          <RadioGroup
            label="Tile size"
            variant="segmented"
            iconOnly
            value={density}
            onValueChange={(v) => setDensity(v as GalleryDensity)}
            options={densityOptions}
          />
        </div>
        <JustifiedGallery
          aria-label="Archive"
          sections={sections}
          density={density}
          onItemClick={(i) => setIndex(i)}
          renderOverlay={(item) => (String(item.id).endsWith('-7') ? <StarFilledIcon size="sm" /> : null)}
        />
        <Lightbox
          items={flat.map((p) => ({ src: p.src, alt: p.alt, width: p.width, height: p.height, caption: p.alt }))}
          index={index ?? 0}
          onIndexChange={setIndex}
          open={index !== null}
          onOpenChange={(o) => !o && setIndex(null)}
        />
      </div>
    );
  },
};

/** Selection mode: click to toggle, shift-click for a range, or drag a box with the mouse. */
export const Selecting: StoryObj = {
  render: () => {
    const sections = useMemo(() => makeRolls().slice(0, 2), []);
    const [selected, setSelected] = useState<Set<GalleryId>>(new Set());
    return (
      <div style={{ padding: '24px 16px' }}>
        <p className="jr-type-label-mono" style={{ margin: '0 0 16px', color: 'var(--jr-color-text-muted)' }} aria-live="polite">
          {selected.size} selected
        </p>
        <JustifiedGallery
          aria-label="Archive"
          sections={sections}
          density="compact"
          selectable
          selectedIds={selected}
          onSelectionChange={setSelected}
          renderOverlay={(item) => (String(item.id).endsWith('-3') ? <LockIcon size="sm" /> : null)}
        />
      </div>
    );
  },
};
