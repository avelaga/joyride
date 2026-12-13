import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from './Badge';
import { Table } from './Table';

const meta = {
  title: 'Components/Table',
  component: Table,
  args: {
    caption: 'Your order',
    rowKey: 'item',
    columns: [
      { key: 'item', header: 'Item' },
      { key: 'size', header: 'Size' },
      { key: 'qty', header: 'Qty', numeric: true, width: 80 },
      { key: 'price', header: 'Price', numeric: true, width: 120 },
    ],
    rows: [
      { item: 'Photo print, 8×10', size: '—', qty: 1, price: '$40.00' },
      { item: 'Shirt', size: 'M', qty: 2, price: '$70.00' },
      { item: 'Sticker pack', size: '—', qty: 1, price: '$6.00' },
    ],
    footer: { item: 'Total', qty: 4, price: '$116.00' },
  },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An order summary: numbers right-aligned in tabular figures, a totals row under the line. */
export const OrderSummary: Story = {};

/** Cells can hold components. */
export const WithBadges: Story = {
  args: {
    caption: 'Orders',
    rowKey: 'order',
    columns: [
      { key: 'order', header: 'Order' },
      { key: 'date', header: 'Date' },
      { key: 'status', header: 'Status' },
      { key: 'total', header: 'Total', numeric: true },
    ],
    rows: [
      { order: '#1042', date: 'Dec 2', status: <Badge tone="success">Shipped</Badge>, total: '$116.00' },
      { order: '#1043', date: 'Dec 4', status: <Badge>Packing</Badge>, total: '$40.00' },
      { order: '#1044', date: 'Dec 9', status: <Badge tone="danger">Refunded</Badge>, total: '$35.00' },
    ],
    footer: undefined,
  },
};
