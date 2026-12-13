import type { Meta, StoryObj } from '@storybook/react';
import { Marker } from './Text';

const meta = {
  title: 'Components/Marker',
  component: Marker,
  args: { children: 'Client' },
  parameters: {
    docs: {
      description: {
        component:
          'A white word with a dot. Client work only, today. Work done at a job gets no marker: "● At Biorce" was tried and removed, because the title already named the company.',
      },
    },
  },
} satisfies Meta<typeof Marker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
