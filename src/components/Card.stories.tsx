import type { Meta, StoryObj } from '@storybook/react';
import { placeholderImage } from '../stories/placeholderImage';
import { Card } from './Card';
import { Image } from './Image';
import { Marker, MetaLine } from './Text';

const meta = {
  title: 'Components/Card',
  component: Card,
  args: {
    title: 'Miami Vice Fever Dream',
    href: '#',
    meta: (
      <MetaLine>
        Photo
        {'2018–19'}
      </MetaLine>
    ),
    media: <Image src={placeholderImage(3)} alt="Placeholder photo" />,
    link: { label: 'See the photos', href: '#' },
    children: 'A photo series.',
  },
  parameters: {
    docs: {
      description: {
        component:
          "The home card. Hover the title bar for the invert sweep: it sweeps in over 1.1s and eases back over 0.7s from wherever it is, so a quick hover still eases out. Tab to the title for the same sweep with the focus ring. The title is the card's link; the whole card isn't, so screen readers hear one clear name.",
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Media and text side by side, as on a wide screen. */
export const Default: Story = {};

/** Narrow: the card stacks (by container query, not the window). */
export const Narrow: Story = {
  decorators: [(Story) => <div style={{ maxWidth: 420 }}>{Story()}</div>],
  args: {
    title: 'YouTube',
    meta: (
      <MetaLine>
        Video
        {'2025–now'}
      </MetaLine>
    ),
    media: <Image src={placeholderImage(7)} alt="Placeholder video still" />,
    link: { label: 'Watch on YouTube', href: '#', external: true },
    children: 'The car channel.',
  },
};

/** No media: a title bar and a short description. */
export const TextOnly: Story = {
  args: {
    title: 'Biorce Design System',
    meta: (
      <MetaLine>
        Software
        {'2025–now'}
      </MetaLine>
    ),
    media: undefined,
    link: { label: 'Read the write-up', href: '#' },
    children: 'Before it, each product drifted its own way. 80+ components, about 30 engineers.',
  },
};

/** With a Marker instead of a meta line. */
export const Client: Story = {
  args: {
    title: 'Track Dog Racing',
    meta: <Marker>Client</Marker>,
    media: <Image src={placeholderImage(11)} alt="Placeholder photo" />,
    link: undefined,
    children: undefined,
  },
};

/** A stack of cards, as on the home page. */
export const Stack: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 40 }}>
      {[
        { title: 'Miami Vice Fever Dream', type: 'Photo', year: '2018–19', seed: 3 },
        { title: 'YouTube', type: 'Video', year: '2025–now', seed: 7 },
        { title: 'User Void', type: 'Photo', year: '2019', seed: 5 },
      ].map((c) => (
        <Card
          key={c.title}
          title={c.title}
          href="#"
          meta={
            <MetaLine>
              {c.type}
              {c.year}
            </MetaLine>
          }
          media={<Image src={placeholderImage(c.seed)} alt="Placeholder photo" />}
        />
      ))}
    </div>
  ),
};
