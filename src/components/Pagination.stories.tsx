import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Pagination } from './Pagination';

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  args: { page: 1, pageCount: 12 },
  parameters: {
    docs: {
      description: {
        component:
          'Moves through a long sequence a page at a time. The current page inverts, like a chosen size. Use `getHref` when pages have their own addresses (better for sharing and the back button), or `onPageChange` when they don\'t.',
      },
    },
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A photo gallery, paged with buttons. */
export const Interactive: Story = {
  render: (args) => {
    const [page, setPage] = useState(5);
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <p className="jr-type-meta" style={{ margin: 0, color: 'var(--jr-color-text-muted)' }}>
          Photo portfolio · page {page} of {args.pageCount}
        </p>
        <Pagination {...args} page={page} onPageChange={setPage} />
      </div>
    );
  },
};

/** Pages as links. Previous is disabled on the first page. */
export const Links: Story = { args: { page: 1, getHref: (p: number) => `#page-${p}` } };

/** Few enough pages that there's no ellipsis. */
export const Short: Story = { args: { page: 2, pageCount: 4, getHref: (p: number) => `#page-${p}` } };
