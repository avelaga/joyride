import type { Meta, StoryObj } from '@storybook/react';
import { Breadcrumb } from './Breadcrumb';

const meta = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  args: {
    items: [
      { label: 'Portfolio', href: '#' },
      { label: 'Photo', href: '#' },
      { label: 'Miami Vice Fever Dream' },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Where a page sits, as a meta line. Earlier steps are links; the last is the current page, in full text colour and not a link. Pass `as={NextLink}` to render through Next.js.',
      },
    },
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TwoLevels: Story = { args: { items: [{ label: 'Merch', href: '#' }, { label: 'Night drive tee' }] } };
