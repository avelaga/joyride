import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from './Badge';
import { Button } from './Button';
import { AppHeader, PageHeader, SectionHeader } from './Header';
import { Link } from './Link';
import { StatusIndicator } from './StatusIndicator';
import { MetaLine } from './Text';

const meta = {
  title: 'Components/Header',
  component: AppHeader,
  parameters: { layout: 'fullscreen' },
  args: {
    brand: <span className="jr-type-title">Pebble</span>,
    status: (
      <StatusIndicator pulse tone="info">
        Building
      </StatusIndicator>
    ),
    actions: (
      <>
        <Button size="small">Theme</Button>
        <Button size="small">Log out</Button>
      </>
    ),
  },
} satisfies Meta<typeof AppHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An app's top bar: brand and status, then actions at the far end. */
export const App: Story = {};

/** With navigation, as in Dime. On phones the nav moves to its own row. */
export const WithNav: Story = {
  args: {
    brand: <span className="jr-type-title">Dime</span>,
    status: <StatusIndicator progress="3/40">Categorizing</StatusIndicator>,
    nav: (
      <nav style={{ display: 'flex', gap: 'var(--jr-space-nav-gap)' }}>
        {['Month', 'Year', 'Trends', 'Transactions', 'Accounts'].map((l, i) => (
          <Link key={l} variant="nav" href="#" current={i === 0}>
            {l}
          </Link>
        ))}
      </nav>
    ),
    actions: <Button size="small">Theme</Button>,
    sticky: true,
  },
};

/** The top of a page inside an app: back, title, state, actions. */
export const Page: Story = {
  render: () => (
    <div style={{ padding: 24 }}>
      <PageHeader
        back={{ label: 'Posts', href: '#' }}
        title="Night drives"
        meta={
          <>
            <Badge>Draft</Badge>
            <Badge tone="warning">Private</Badge>
          </>
        }
        actions={
          <>
            <Button>Save draft</Button>
            <Button variant="primary">Publish</Button>
          </>
        }
      />
    </div>
  ),
};

/** The site's title bar, made general: heads a group in a long list. */
export const Section: Story = {
  render: () => (
    <div style={{ padding: 24, display: 'grid', gap: 32 }}>
      <SectionHeader title="Roll 42" meta={<MetaLine>Portra 400{'36 frames'}</MetaLine>} action={<Button size="small">Select roll</Button>} />
      <SectionHeader title="May 2026" meta={<span className="jr-tabular">$4,118.55</span>} />
    </div>
  ),
};
