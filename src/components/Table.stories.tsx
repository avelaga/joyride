import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Badge } from './Badge';
import { EditIcon, TrashIcon } from './Icon';
import { IconButton } from './IconButton';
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

const transactions = [
  { id: 't1', date: 'Nov 28', merchant: <>Trader Joe’s<span className="jr-cell-sub">Groceries</span></>, name: 'Trader Joe’s', amount: '$42.10', cents: 4210 },
  { id: 't2', date: 'Nov 27', merchant: <>Amtrak<span className="jr-cell-sub">Travel · Trip: Coast</span></>, name: 'Amtrak', amount: '$118.00', cents: 11800 },
  { id: 't3', date: 'Nov 26', merchant: <>Blue Bottle<span className="jr-cell-sub">Coffee</span></>, name: 'Blue Bottle', amount: '$6.50', cents: 650 },
  { id: 't4', date: 'Nov 24', merchant: <>Kodak Portra 400, 5 rolls<span className="jr-cell-sub">Film</span></>, name: 'Kodak Portra 400', amount: '$74.95', cents: 7495 },
];
const txColumns = [
  { key: 'merchant', header: 'Merchant', sortable: true, sortValue: (r: Record<string, unknown>) => String(r.name) },
  { key: 'date', header: 'Date', width: 90 },
  { key: 'amount', header: 'Amount', numeric: true, sortable: true, sortValue: (r: Record<string, unknown>) => Number(r.cents) },
];

/** Sortable columns (the table sorts itself, or pass `sort` to control it), selectable rows with select-all, and a muted second line in a cell (`.jr-cell-sub`). Click a heading. */
export const Transactions: Story = {
  render: () => {
    const [selected, setSelected] = useState<string[]>([]);
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Table
          caption="November"
          rowKey="id"
          columns={txColumns}
          rowLabel={(r) => String(r.name)}
          rows={transactions}
          defaultSort={{ key: 'amount', direction: 'desc' }}
          selectable
          selectedKeys={selected}
          onSelectionChange={setSelected}
        />
        <span className="jr-field-hint">{selected.length} selected</span>
      </div>
    );
  },
};

/** Categories that open into subcategories. */
export const Expandable: Story = {
  args: {
    caption: 'Spending by category',
    rowKey: 'id',
    columns: [
      { key: 'category', header: 'Category' },
      { key: 'total', header: 'Total', numeric: true, width: 120 },
    ],
    rows: [
      { id: 'food', category: 'Food', total: '$612.40' },
      { id: 'travel', category: 'Travel', total: '$418.00' },
      { id: 'film', category: 'Film', total: '$74.95' },
    ],
    footer: undefined,
    defaultExpandedKeys: ['food'],
    getChildren: (row) =>
      row.id === 'food'
        ? [
            { id: 'groceries', category: 'Groceries', total: '$402.10' },
            { id: 'dining', category: 'Dining out', total: '$180.30' },
            { id: 'coffee', category: 'Coffee', total: '$30.00' },
          ]
        : row.id === 'travel'
          ? [{ id: 'trains', category: 'Trains', total: '$418.00' }]
          : undefined,
  },
};

/** Row actions at the end, a dimmed row, truncated text with the full title on hover, and stacking into blocks on phones (resize the window under 600px). */
export const PostList: Story = {
  args: {
    caption: 'Posts',
    rowKey: 'id',
    stackOnPhone: true,
    columns: [
      { key: 'title', header: 'Title', truncate: true },
      { key: 'status', header: 'Status' },
      { key: 'created', header: 'Created', width: 110 },
    ],
    rows: [
      { id: 'p1', title: 'Indexing six thousand film scans on a Raspberry Pi, and what broke first', status: <Badge tone="success">Published</Badge>, created: 'Nov 20' },
      { id: 'p2', title: 'A headless blog in one Worker', status: <Badge tone="info">Draft</Badge>, created: 'Nov 12' },
      { id: 'p3', title: 'Notes on the dotted line', status: <Badge tone="warning">Private</Badge>, created: 'Oct 30' },
    ],
    footer: undefined,
    getRowProps: (row) => ({ dimmed: row.id === 'p3' }),
    rowActions: () => (
      <span style={{ display: 'inline-flex', gap: 4 }}>
        <IconButton size="small" label="Edit">
          <EditIcon size="sm" />
        </IconButton>
        <IconButton size="small" tone="danger" label="Delete">
          <TrashIcon size="sm" />
        </IconButton>
      </span>
    ),
  },
};

/** A wide grid that scrolls sideways with its first column held in place. */
export const StickyFirstColumn: Story = {
  args: {
    caption: 'Statements on file',
    rowKey: 'card',
    stickyFirstColumn: true,
    footer: undefined,
    columns: [
      { key: 'card', header: 'Card', width: 160 },
      ...['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => ({ key: m, header: m, width: 64 })),
    ],
    rows: [
      Object.fromEntries([['card', 'Card ending 4417'], ...['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => [m, i < 10 ? '✓' : '·'])]),
      Object.fromEntries([['card', 'Card ending 0921'], ...['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => [m, i % 4 === 3 ? '✕' : '✓'])]),
    ],
  },
  decorators: [(Story) => <div style={{ maxWidth: 520 }}>{Story()}</div>],
};

/** Empty, loading, and a cap with "Show all". */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 40 }}>
      <Table {...args} caption="Nothing yet" rows={[]} footer={undefined} />
      <Table {...args} caption="Loading" rows={[]} loading footer={undefined} />
      <Table {...args} caption="Capped at two" maxRows={2} footer={undefined} />
    </div>
  ),
};

/** Compact density, for dense tools: set data-jr-density="compact" on any wrapper. */
export const Compact: Story = {
  decorators: [(Story) => <div data-jr-density="compact">{Story()}</div>],
};
