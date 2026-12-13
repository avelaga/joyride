import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Accordion,
  AccordionItem,
  Breadcrumb,
  Container,
  Grid,
  Pagination,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  paginationRange,
} from './navigation';

afterEach(cleanup);

// Radix measures with ResizeObserver, which jsdom doesn't have
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

describe('Tabs', () => {
  const tabs = () =>
    render(
      <Tabs defaultValue="overview">
        <TabList aria-label="Write-up">
          <Tab value="overview">Overview</Tab>
          <Tab value="decisions">Decisions</Tab>
        </TabList>
        <TabPanel value="overview">Overview text</TabPanel>
        <TabPanel value="decisions">Decisions text</TabPanel>
      </Tabs>,
    );

  it('is a named tablist with the current tab selected', () => {
    tabs();
    expect(screen.getByRole('tablist', { name: 'Write-up' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toBe('Overview text');
  });

  it('arrow keys move focus to the next tab, which selects it', async () => {
    tabs();
    const first = screen.getByRole('tab', { name: 'Overview' });
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    // Radix moves focus on the next tick
    await act(() => new Promise((r) => setTimeout(r, 0)));
    const second = screen.getByRole('tab', { name: 'Decisions' });
    expect(document.activeElement).toBe(second);
    expect(second.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toBe('Decisions text');
  });
});

describe('Accordion', () => {
  it('toggles aria-expanded and is a heading button', () => {
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="shipping" title="Shipping">
          Ships in 5–8 days.
        </AccordionItem>
      </Accordion>,
    );
    const trigger = screen.getByRole('button', { name: 'Shipping' });
    expect(trigger.closest('h3')).not.toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Ships in 5–8 days.')).toBeTruthy();
  });
});

describe('Breadcrumb', () => {
  it('is a named nav whose last item is the current page and not a link', () => {
    render(
      <Breadcrumb
        items={[{ label: 'Portfolio', href: '/portfolio' }, { label: 'Photo', href: '/photo' }, { label: 'Miami Vice Fever Dream' }]}
      />,
    );
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav.querySelectorAll('a')).toHaveLength(2);
    const current = screen.getByText('Miami Vice Fever Dream');
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(current.tagName).not.toBe('A');
    expect(nav.querySelector('.jr-breadcrumb-sep')?.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('Pagination', () => {
  it('is a named nav with the current page marked and prev disabled on page 1', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} pageCount={12} onPageChange={onPageChange} />);
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('next is disabled on the last page, and links render with getHref', () => {
    render(<Pagination page={12} pageCount={12} getHref={(p) => `/gallery?page=${p}`} />);
    expect(screen.getByRole('link', { name: 'Page 11' }).getAttribute('href')).toBe('/gallery?page=11');
    expect(screen.getByLabelText('Next page').getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByLabelText('Next page').tagName).not.toBe('A');
  });

  it('shows first, last, the current page and its siblings, with gaps', () => {
    expect(paginationRange(6, 12)).toEqual([1, 'gap-start', 5, 6, 7, 'gap-end', 12]);
    expect(paginationRange(1, 12)).toEqual([1, 2, 'gap-end', 12]);
    expect(paginationRange(2, 4)).toEqual([1, 2, 3, 4]);
  });
});

describe('layout', () => {
  it('Stack resolves gap tokens by job, Grid builds columns, Container renders its element', () => {
    const { container } = render(
      <>
        <Stack gap="nav-gap" direction="row" wrap data-testid="stack" />
        <Grid minItem="280px" gap={16} data-testid="grid" />
        <Container as="main" />
      </>,
    );
    const stack = screen.getByTestId('stack');
    expect(stack.style.gap).toBe('var(--jr-space-nav-gap)');
    expect(stack.style.flexWrap).toBe('wrap');
    expect(screen.getByTestId('grid').style.gridTemplateColumns).toContain('280px');
    expect(container.querySelector('main.jr-container')).not.toBeNull();
  });
});
