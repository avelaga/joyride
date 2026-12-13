import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';

export type SelectId = string | number;

/** An item's box, relative to the container's top-left corner. */
export interface SelectItemRect {
  id: SelectId;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DragSelectOptions {
  /** The container the drag happens in. It should be `position: relative`. */
  containerRef: RefObject<HTMLElement | null>;
  /** Off by default: only selection mode drags. */
  enabled: boolean;
  /** What's selected now. A drag adds to it, or takes away if it started on a selected item. */
  selected: ReadonlySet<SelectId>;
  onChange: (next: Set<SelectId>) => void;
  /**
   * Every selectable item's box. Pass this for virtualised lists, whose off-screen items
   * aren't in the DOM. Without it, the hook reads `[data-select-id]` elements in the container
   * (their ids come back as strings).
   */
  getItems?: () => SelectItemRect[];
  /** Distance from the window edge, in px, where dragging scrolls the page. Default 80. */
  edge?: number;
}

export interface DragSelect {
  /** Spread on the container. */
  containerProps: {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
    onClickCapture: (e: MouseEvent<HTMLElement>) => void;
  };
  /** Style for the selection rectangle while dragging (absolute, in container coordinates), else null. */
  rectStyle: CSSProperties | null;
  dragging: boolean;
}

const START_DISTANCE = 4; // px before a press becomes a drag; shorter is a click
const MAX_SPEED = 28; // px per frame of auto-scroll

/**
 * Rectangle selection with a mouse or pen: press, drag a box, and everything it touches is
 * selected (or deselected, if the press started on a selected item). Dragging near the top
 * or bottom of the window scrolls the page. Touch keeps scrolling. A press that doesn't move
 * stays an ordinary click; the click that ends a drag is swallowed.
 *
 * @example
 * const { containerProps, rectStyle } = useDragSelect({ containerRef, enabled: selecting, selected, onChange: setSelected });
 * <div ref={containerRef} {...containerProps} style={{ position: 'relative' }}>
 *   {tiles}
 *   {rectStyle && <div className="jr-select-rect" style={rectStyle} />}
 * </div>
 */
export function useDragSelect(options: DragSelectOptions): DragSelect {
  const latest = useRef(options);
  latest.current = options;
  const [rect, setRect] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const drag = useRef<{
    startX: number; // container coordinates
    startY: number;
    clientX: number;
    clientY: number;
    base: Set<SelectId>;
    add: boolean;
    moved: boolean;
  } | null>(null);
  const raf = useRef(0);
  const swallowClick = useRef(false);

  const itemsNow = useCallback((): SelectItemRect[] => {
    const { getItems, containerRef } = latest.current;
    if (getItems) return getItems();
    const el = containerRef.current;
    if (!el) return [];
    const box = el.getBoundingClientRect();
    return Array.from(el.querySelectorAll<HTMLElement>('[data-select-id]')).map((node) => {
      const r = node.getBoundingClientRect();
      return { id: node.dataset.selectId as string, x: r.left - box.left, y: r.top - box.top, width: r.width, height: r.height };
    });
  }, []);

  const toContainer = (clientX: number, clientY: number) => {
    const box = latest.current.containerRef.current?.getBoundingClientRect();
    return box ? { x: clientX - box.left, y: clientY - box.top } : { x: clientX, y: clientY };
  };

  const update = useCallback(() => {
    const d = drag.current;
    if (!d) return;
    const p = toContainer(d.clientX, d.clientY);
    const x0 = Math.min(d.startX, p.x);
    const x1 = Math.max(d.startX, p.x);
    const y0 = Math.min(d.startY, p.y);
    const y1 = Math.max(d.startY, p.y);
    if (!d.moved && Math.hypot(p.x - d.startX, p.y - d.startY) < START_DISTANCE) return;
    d.moved = true;
    setRect({ x0, y0, x1, y1 });
    const next = new Set(d.base);
    for (const item of itemsNow()) {
      const hit = item.x < x1 && item.x + item.width > x0 && item.y < y1 && item.y + item.height > y0;
      if (hit) d.add ? next.add(item.id) : next.delete(item.id);
    }
    latest.current.onChange(next);
  }, [itemsNow]);

  const end = useCallback(() => {
    const d = drag.current;
    if (!d) return;
    if (d.moved) swallowClick.current = true;
    drag.current = null;
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    setRect(null);
  }, []);

  useEffect(() => {
    const autoScroll = () => {
      raf.current = 0;
      const d = drag.current;
      if (!d || !d.moved) return;
      const edge = latest.current.edge ?? 80;
      const h = window.innerHeight;
      const dy = d.clientY < edge ? -((edge - d.clientY) / edge) * MAX_SPEED : d.clientY > h - edge ? ((d.clientY - (h - edge)) / edge) * MAX_SPEED : 0;
      if (!dy) return;
      window.scrollBy(0, dy);
      update();
      raf.current = requestAnimationFrame(autoScroll);
    };
    const onMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      d.clientX = e.clientX;
      d.clientY = e.clientY;
      update();
      if (d.moved && !raf.current) raf.current = requestAnimationFrame(autoScroll);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      drag.current = null;
    };
  }, [update, end]);

  // Turning selection mode off mid-drag ends the drag
  useEffect(() => {
    if (!options.enabled) end();
  }, [options.enabled, end]);

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const { enabled, selected } = latest.current;
    if (!enabled || e.button !== 0 || e.pointerType === 'touch' || e.shiftKey || e.metaKey || e.ctrlKey) return;
    const p = toContainer(e.clientX, e.clientY);
    const under = itemsNow().find((it) => p.x >= it.x && p.x <= it.x + it.width && p.y >= it.y && p.y <= it.y + it.height);
    drag.current = {
      startX: p.x,
      startY: p.y,
      clientX: e.clientX,
      clientY: e.clientY,
      base: new Set(selected),
      add: under ? !selected.has(under.id) : true,
      moved: false,
    };
    // No text selection or native image drag while sweeping a box
    e.preventDefault();
  }, [itemsNow]);

  const onClickCapture = useCallback((e: MouseEvent<HTMLElement>) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const rectStyle: CSSProperties | null = rect
    ? { position: 'absolute', left: rect.x0, top: rect.y0, width: rect.x1 - rect.x0, height: rect.y1 - rect.y0, pointerEvents: 'none' }
    : null;

  return { containerProps: { onPointerDown, onClickCapture }, rectStyle, dragging: rect !== null };
}
