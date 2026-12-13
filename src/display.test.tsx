import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MetaLine } from './components/Text';
import { Badge, Card, EmptyState, Image, Progress, Skeleton, Spinner, Table } from './display';

afterEach(cleanup);

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

// jsdom has no matchMedia
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;

describe('Image', () => {
  it('fades: lazy, hidden until loaded, then marked loaded', () => {
    render(<Image src="/a.jpg" alt="A photo" />);
    const img = screen.getByAltText('A photo');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.className).toContain('jr-image--fade');
    expect(img.className).not.toContain('is-loaded');
    fireEvent.load(img);
    expect(img.className).toContain('is-loaded');
  });

  it('priority skips the fade and loads at once at high priority', () => {
    render(<Image src="/a.jpg" alt="First photo" priority />);
    const img = screen.getByAltText('First photo');
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority')).toBe('high');
    expect(img.className).not.toContain('jr-image--fade');
  });

  it('ratio wraps it in a frame of that shape', () => {
    const { container } = render(<Image src="/a.jpg" alt="" ratio="3 / 2" focus="20% 50%" />);
    const frame = container.querySelector('.jr-image-frame') as HTMLElement;
    expect(frame.style.aspectRatio).toBe('3 / 2');
    expect((frame.querySelector('img') as HTMLElement).style.objectPosition).toBe('20% 50%');
  });
});

describe('Card', () => {
  it('titles with a link, shows the meta, and names its own link after the card', () => {
    render(
      <Card title="Miami Vice Fever Dream" href="/miamivice" meta={<MetaLine>Photo{'2018–19'}</MetaLine>} link={{ label: 'See the photos', href: '/miamivice' }}>
        A photo series.
      </Card>,
    );
    expect(screen.getByRole('heading', { name: 'Miami Vice Fever Dream' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Miami Vice Fever Dream' }).getAttribute('href')).toBe('/miamivice');
    expect(screen.getByText('Photo')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'See the photos: Miami Vice Fever Dream' })).toBeTruthy();
  });

  it('renders the sweep bar hidden from screen readers, and survives a hover', () => {
    const { container } = render(<Card title="YouTube" />);
    const bar = container.querySelector('.jr-sweep')!;
    expect(bar.getAttribute('aria-hidden')).toBe('true');
    fireEvent.pointerEnter(container.querySelector('.jr-card-bar')!);
    fireEvent.pointerLeave(container.querySelector('.jr-card-bar')!);
  });
});

describe('Badge', () => {
  it('is a word with its tone', () => {
    render(<Badge tone="danger">Sold out</Badge>);
    expect(screen.getByText('Sold out').className).toContain('jr-badge--danger');
  });
});

describe('Table', () => {
  it('has a caption, column headers and row headers', () => {
    render(
      <Table
        caption="Your order"
        rowKey="item"
        columns={[
          { key: 'item', header: 'Item' },
          { key: 'price', header: 'Price', numeric: true },
        ]}
        rows={[{ item: 'Shirt', price: '$35.00' }]}
        footer={{ item: 'Total', price: '$35.00' }}
      />,
    );
    expect(screen.getByRole('table', { name: 'Your order' })).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Price' }).getAttribute('scope')).toBe('col');
    expect(screen.getByRole('rowheader', { name: 'Shirt' }).getAttribute('scope')).toBe('row');
    expect(screen.getAllByText('$35.00')[0].className).toContain('jr-table-cell--numeric');
  });
});

describe('Spinner and Progress', () => {
  it('Spinner is a status with its label', () => {
    render(<Spinner label="Loading photos" />);
    expect(screen.getByRole('status').textContent).toContain('Loading photos');
  });

  it('Progress reports its value and is named by its label', () => {
    render(<Progress label="Uploading" value={7} max={12} valueLabel="7 of 12 photos" />);
    const bar = screen.getByRole('progressbar', { name: 'Uploading' });
    expect(bar.getAttribute('aria-valuenow')).toBe('7');
    expect(bar.getAttribute('aria-valuemax')).toBe('12');
    expect(bar.getAttribute('aria-valuetext')).toBe('7 of 12 photos');
  });

  it('Progress without a value is indeterminate', () => {
    render(<Progress label="Preparing" />);
    expect(screen.getByRole('progressbar').hasAttribute('aria-valuenow')).toBe(false);
  });
});

describe('Skeleton and EmptyState', () => {
  it('Skeleton is hidden from screen readers and keeps its shape', () => {
    const { container } = render(<Skeleton ratio="3 / 2" label="Photo" />);
    const frame = container.firstElementChild as HTMLElement;
    expect(frame.getAttribute('aria-hidden')).toBe('true');
    expect(frame.style.aspectRatio).toBe('3 / 2');
  });

  it('EmptyState has a heading, a sentence and an action', () => {
    render(<EmptyState title="Your cart is empty" description="Prints and shirts ship within a week of a drop." action={<button>Shop merch</button>} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Your cart is empty' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Shop merch' })).toBeTruthy();
  });
});
