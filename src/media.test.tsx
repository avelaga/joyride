import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { FloatingAction, JustifiedGallery, Lightbox, justify, rowsHeight, firstBlockBelow, useSwipe, type GalleryItem, type LightboxItem } from './media';

afterEach(cleanup);

beforeAll(() => {
  // jsdom has no layout: give elements a width so the gallery lays out, and stub what Radix needs
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 1000 });
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  // requestAnimationFrame runs on the next tick in jsdom; run it straight away for scroll updates
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
    cb(0);
    return 0;
  });
});

const photos = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: i, width: i % 3 === 0 ? 1000 : 1500, height: i % 3 === 0 ? 1500 : 1000 }));

describe('justify', () => {
  it('fills every row but the last to the container width, within 1px', () => {
    const rows = justify(photos(40), 1000, 240, { gap: 3 });
    expect(rows.length).toBeGreaterThan(3);
    for (const row of rows.slice(0, -1)) {
      const used = row.items.reduce((sum, it) => sum + it.width, 0) + 3 * (row.items.length - 1);
      expect(Math.abs(used - 1000)).toBeLessThan(1);
      // Every item in a row shares its height
      for (const it of row.items) expect(it.height).toBeCloseTo(row.height);
    }
  });

  it('keeps the last row at the target height instead of stretching it', () => {
    const rows = justify(photos(2), 1000, 240, { gap: 3 });
    expect(rows).toHaveLength(1);
    expect(rows[0].height).toBe(240);
    const used = rows[0].items.reduce((sum, it) => sum + it.width, 0);
    expect(used).toBeLessThan(1000);
  });

  it('stacks rows with the gap between them, from startY', () => {
    const rows = justify(photos(20), 1000, 200, { gap: 6, startY: 100 });
    expect(rows[0].y).toBe(100);
    expect(rows[1].y).toBeCloseTo(rows[0].y + rows[0].height + 6);
    expect(rowsHeight(rows)).toBeCloseTo(rows.at(-1)!.y + rows.at(-1)!.height - 100);
  });

  it('finds the first visible block by binary search', () => {
    const blocks = [0, 100, 200, 300].map((y) => ({ y, height: 90 }));
    expect(firstBlockBelow(blocks, 0)).toBe(0);
    expect(firstBlockBelow(blocks, 195)).toBe(2);
    expect(firstBlockBelow(blocks, 1000)).toBe(4);
  });
});

const frames: LightboxItem[] = Array.from({ length: 6 }, (_, i) => ({
  src: `/full-${i}.jpg`,
  lowSrc: `/thumb-${i}.jpg`,
  alt: `Frame ${i + 1}`,
  width: 1500,
  height: 1000,
  caption: `Frame ${i + 1}`,
}));

describe('Lightbox', () => {
  it('is a dialog named by the photo, with a counter and a live position', () => {
    render(<Lightbox items={frames} index={2} onIndexChange={() => {}} open onOpenChange={() => {}} />);
    const dialog = screen.getByRole('dialog', { name: 'Frame 3' });
    expect(dialog).toBeTruthy();
    expect(screen.getByText('3 / 6')).toBeTruthy();
    expect(screen.getByText('Photo 3 of 6').getAttribute('aria-live')).toBe('polite');
  });

  it('steps with the arrow keys and j/k, and stops at the ends', () => {
    const onIndexChange = vi.fn();
    const { rerender } = render(<Lightbox items={frames} index={2} onIndexChange={onIndexChange} open onOpenChange={() => {}} />);
    const dialog = screen.getByRole('dialog');
    fireEvent.keyDown(dialog, { key: 'ArrowRight' });
    fireEvent.keyDown(dialog, { key: 'k' });
    expect(onIndexChange.mock.calls).toEqual([[3], [1]]);
    onIndexChange.mockClear();
    rerender(<Lightbox items={frames} index={5} onIndexChange={onIndexChange} open onOpenChange={() => {}} />);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowRight' });
    expect(onIndexChange).not.toHaveBeenCalled();
    expect((screen.getByRole('button', { name: 'Next photo' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('closes on Escape', () => {
    const onOpenChange = vi.fn();
    render(<Lightbox items={frames} index={0} onIndexChange={() => {}} open onOpenChange={onOpenChange} />);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('i hides and shows the caption bar', () => {
    render(<Lightbox items={frames} index={0} onIndexChange={() => {}} open onOpenChange={() => {}} />);
    const dialog = screen.getByRole('dialog');
    fireEvent.keyDown(dialog, { key: 'i' });
    expect(dialog.hasAttribute('data-caption-hidden')).toBe(true);
    fireEvent.keyDown(dialog, { key: 'i' });
    expect(dialog.hasAttribute('data-caption-hidden')).toBe(false);
  });
});

const items: GalleryItem[] = Array.from({ length: 300 }, (_, i) => ({
  id: `p${i}`,
  src: `/t/${i}.jpg`,
  width: 1500,
  height: 1000,
  alt: `Photo ${i + 1}`,
}));

describe('JustifiedGallery', () => {
  it('renders only the rows near the window', () => {
    render(<JustifiedGallery items={items} aria-label="Archive" overscan={200} />);
    const tiles = screen.getAllByRole('button');
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles.length).toBeLessThan(300);
    expect(screen.getByRole('region', { name: 'Archive' }).style.height).not.toBe('0px');
  });

  it('opens a photo by its position, and names each tile by its alt', () => {
    const onItemClick = vi.fn();
    render(<JustifiedGallery items={items} onItemClick={onItemClick} />);
    fireEvent.click(screen.getByRole('button', { name: 'Photo 2' }));
    expect(onItemClick).toHaveBeenCalledWith(1, items[1]);
  });

  it('selection mode toggles tiles and shift-click selects a range', () => {
    const onSelectionChange = vi.fn();
    const { rerender } = render(<JustifiedGallery items={items} selectable selectedIds={new Set()} onSelectionChange={onSelectionChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Photo 2' }));
    expect([...onSelectionChange.mock.calls[0][0]]).toEqual(['p1']);
    rerender(<JustifiedGallery items={items} selectable selectedIds={new Set(['p1'])} onSelectionChange={onSelectionChange} />);
    expect(screen.getByRole('button', { name: 'Photo 2' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Photo 5' }), { shiftKey: true });
    expect([...onSelectionChange.mock.calls[1][0]].sort()).toEqual(['p1', 'p2', 'p3', 'p4']);
  });
});

function SwipeTarget(props: { onLeft: () => void; onDown: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useSwipe(ref, { onSwipeLeft: props.onLeft, onSwipeDown: props.onDown });
  return <div ref={ref} data-testid="target" />;
}

// jsdom has no PointerEvent: build one from MouseEvent with the fields the hook reads
function pointer(el: Element, type: string, init: { x: number; y: number; id?: number; pointerType?: string }) {
  const e = new MouseEvent(type, { bubbles: true, clientX: init.x, clientY: init.y });
  Object.defineProperty(e, 'pointerId', { value: init.id ?? 1 });
  Object.defineProperty(e, 'pointerType', { value: init.pointerType ?? 'touch' });
  act(() => {
    el.dispatchEvent(e);
  });
}

describe('useSwipe', () => {
  it('calls back on a one-finger swipe, and ignores two fingers and mice', () => {
    const onLeft = vi.fn();
    const onDown = vi.fn();
    render(<SwipeTarget onLeft={onLeft} onDown={onDown} />);
    const el = screen.getByTestId('target');
    pointer(el, 'pointerdown', { x: 200, y: 100 });
    pointer(el, 'pointerup', { x: 80, y: 110 });
    expect(onLeft).toHaveBeenCalledTimes(1);
    pointer(el, 'pointerdown', { x: 100, y: 100 });
    pointer(el, 'pointerup', { x: 105, y: 220 });
    expect(onDown).toHaveBeenCalledTimes(1);
    // A second finger cancels the gesture
    pointer(el, 'pointerdown', { x: 200, y: 100, id: 1 });
    pointer(el, 'pointerdown', { x: 300, y: 100, id: 2 });
    pointer(el, 'pointerup', { x: 50, y: 100, id: 1 });
    expect(onLeft).toHaveBeenCalledTimes(1);
    pointer(el, 'pointerup', { x: 50, y: 100, id: 2 });
    // A mouse drag isn't a swipe
    pointer(el, 'pointerdown', { x: 200, y: 100, id: 3, pointerType: 'mouse' });
    pointer(el, 'pointerup', { x: 50, y: 100, id: 3, pointerType: 'mouse' });
    expect(onLeft).toHaveBeenCalledTimes(1);
  });
});

describe('FloatingAction', () => {
  it('is hidden and unfocusable until shown', () => {
    const { rerender } = render(<FloatingAction visible={false} />);
    const pill = document.querySelector('.jr-floating-action')!;
    expect(pill.getAttribute('aria-hidden')).toBe('true');
    expect(pill.getAttribute('tabindex')).toBe('-1');
    rerender(<FloatingAction visible />);
    expect(screen.getByRole('button', { name: 'Top' }).hasAttribute('data-visible')).toBe(true);
  });
});
