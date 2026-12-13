import type { Meta, StoryObj } from '@storybook/react';
import { Banner } from './Banner';
import { Button } from './Button';

const meta = {
  title: 'Components/Banner',
  component: Banner,
  args: { tone: 'info', title: 'Statements are 3 months behind', children: 'Upload the latest PDFs to see this month.' },
  argTypes: { tone: { control: 'inline-radio', options: ['neutral', 'info', 'success', 'warning', 'danger'] } },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}>{Story()}</div>],
  parameters: {
    docs: {
      description: {
        component:
          'A notice that stays until it is dealt with. A Toast reports a result and leaves; a Banner describes a state of the page. Each tone has a word-bearing title and an icon, so the tone never depends on colour.',
      },
    },
  },
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};

export const WithAction: Story = {
  args: {
    tone: 'warning',
    title: 'Two statements didn’t import',
    children: 'They look like duplicates of statements already here.',
    action: <Button size="small">Review</Button>,
  },
};

export const Danger: Story = {
  args: { tone: 'danger', title: 'The archive is locked', children: 'Too many wrong passwords. Try again in 15 minutes.' },
};

export const Dismissible: Story = {
  args: { tone: 'success', title: 'All 6 statements imported', children: undefined, onDismiss: () => {} },
};

/** A bar pinned to the top of the page, like Spool's lockdown notice. */
export const Sticky: Story = {
  args: { tone: 'danger', sticky: true, title: 'The archive is locked', children: 'Guests see nothing until it unlocks.' },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div style={{ height: 240, overflow: 'auto' }}>
        {Story()}
        <p style={{ padding: 16, height: 600 }}>Scroll: the bar stays.</p>
      </div>
    ),
  ],
};

export const AllTones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <Banner title="Neutral">No icon: plain news.</Banner>
      <Banner tone="info" title="Info">Indexing 6,000 scans.</Banner>
      <Banner tone="success" title="Success">All statements imported.</Banner>
      <Banner tone="warning" title="Warning">Changes not deployed.</Banner>
      <Banner tone="danger" title="Error">The build failed.</Banner>
    </div>
  ),
};
