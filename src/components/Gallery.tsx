import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useDragSelect, type SelectItemRect } from '../hooks/useDragSelect';
import { useMeasure } from '../hooks/useMeasure';
import { firstBlockBelow, justify, type JustifyId } from '../lib/justify';
import { cx } from '../utils';
import { CheckIcon } from './Icon';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type GalleryId = JustifyId;

export interface GalleryItem {
  id: GalleryId;
  src: string;
  srcSet?: string;
  sizes?: string;
  /** Natural size. Only the ratio matters. */
  width: number;
  height: number;
  /** Describes the photo. It names the tile's button, so screen readers can tell tiles apart. */
  alt: string;
  /** A colour shown until the photo loads, e.g. its dominant colour. Default `surface`. */
  placeholder?: string;
}

export interface GallerySection {
  id: GalleryId;
  /** Shown above the section's rows, and pinned to the top while you scroll through it. */
  header: ReactNode;
  items: GalleryItem[];
}

export type GalleryDensity = 'compact' | 'default' | 'large';

export interface JustifiedGalleryProps {
  /** A flat list of photos. Use `sections` instead to group them. */
  items?: GalleryItem[];
  /** Photos grouped under headers (rolls, days, albums). */
  sections?: GallerySection[];
  /** Row height: `compact` about 160px, `default` 240px, `large` 360px. Smaller on phones. */
  density?: GalleryDensity;
  /** Called with the photo's position across every section, and the photo. Opens a Lightbox, usually. */
  onItemClick?: (index: number, item: GalleryItem) => void;
  /**
   * Selection mode: a click toggles a photo, shift-click selects a range, and a mouse drag
   * selects everything in its box. `onItemClick` isn't called while selecting.
   */
  selectable?: boolean;
  selectedIds?: ReadonlySet<GalleryId>;
  onSelectionChange?: (next: Set<GalleryId>) => void;
  /** Corner marks on a tile: a star, a lock. Decorative; put the meaning in `alt` too. */
  renderOverlay?: (item: GalleryItem) => ReactNode;
  /** Px above and below the window to keep rendered. Default 800. */
  overscan?: number;
  /** Names the gallery for screen readers. */
  'aria-label'?: string;
  className?: string;
}

/** What a gallery's ref can do. */
export interface JustifiedGalleryHandle {
  /** Scrolls the window so the photo at this index is in view (e.g. after closing the Lightbox). */
  scrollToIndex: (index: number) => void;
  element: HTMLDivElement | null;
}

const TARGET: Record<GalleryDensity, number> = { compact: 160, default: 240, large: 360 };
const GAP: Record<GalleryDensity, number> = { compact: 2, default: 3, large: 6 };
const HEADER = 56;
const SECTION_GAP = 32;

type Block =
  | { kind: 'header'; y: number; height: number; section: number }
  | { kind: 'row'; y: number; height: number; section: number; items: { flat: number; x: number; width: number; height: number }[] };

interface Layout {
  blocks: Block[];
  height: number;
  flat: GalleryItem[];
  // Section index per header block, for the pinned header
  headers: { section: number; y: number }[];
}

function layoutGallery(sections: GallerySection[], grouped: boolean, width: number, density: GalleryDensity): Layout {
  const blocks: Block[] = [];
  const flat: GalleryItem[] = [];
  const headers: Layout['headers'] = [];
  if (width <= 0) return { blocks, height: 0, flat, headers };
  const small = width < 600;
  const target = Math.round(TARGET[density] * (small ? 0.6 : 1));
  const gap = GAP[density];
  let y = 0;
  sections.forEach((section, s) => {
    if (grouped) {
      if (s > 0) y += SECTION_GAP;
      blocks.push({ kind: 'header', y, height: HEADER, section: s });
      headers.push({ section: s, y });
      y += HEADER;
    }
    const offset = flat.length;
    flat.push(...section.items);
    const rows = justify(section.items, width, target, { gap, startY: y });
    for (const row of rows) {
      blocks.push({
        kind: 'row',
        y: row.y,
        height: row.height,
        section: s,
        items: row.items.map((it) => ({ flat: offset + it.index, x: it.x, width: it.width, height: it.height })),
      });
    }
    if (rows.length) {
      const last = rows[rows.length - 1];
      y = last.y + last.height;
    }
  });
  return { blocks, height: y, flat, headers };
}

/**
 * A photo archive in justified rows: every photo uncropped, every row the full width, like
 * contact sheets laid edge to edge. Only the rows near the window are rendered, so thousands
 * of photos scroll as lightly as a dozen. Tiles fade in over a placeholder colour as they load.
 *
 * In selection mode, selected tiles carry an inverted check in their corner.
 *
 * @example
 * <JustifiedGallery sections={rolls} density="default" onItemClick={(i) => openViewer(i)} />
 */
export const JustifiedGallery = forwardRef<JustifiedGalleryHandle, JustifiedGalleryProps>(function JustifiedGallery(
  {
    items,
    sections,
    density = 'default',
    onItemClick,
    selectable = false,
    selectedIds,
    onSelectionChange,
    renderOverlay,
    overscan = 800,
    'aria-label': ariaLabel,
    className,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { width } = useMeasure(containerRef);
  const grouped = sections !== undefined;
  const allSections = useMemo<GallerySection[]>(() => sections ?? [{ id: '__all', header: null, items: items ?? [] }], [sections, items]);
  const layout = useMemo(() => layoutGallery(allSections, grouped, width, density), [allSections, grouped, width, density]);
  const selected = selectedIds ?? EMPTY;

  // The slice of the gallery that's on screen, in gallery coordinates
  const [view, setView] = useState({ top: 0, bottom: 0 });
  useIsomorphicLayoutEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = containerRef.current;
      if (!el) return;
      const top = -el.getBoundingClientRect().top;
      const next = { top, bottom: top + window.innerHeight };
      setView((v) => (v.top === next.top && v.bottom === next.bottom ? v : next));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [layout]);

  const visible = useMemo(() => {
    const out: Block[] = [];
    for (let i = firstBlockBelow(layout.blocks, view.top - overscan); i < layout.blocks.length; i++) {
      const b = layout.blocks[i];
      if (b.y > view.bottom + overscan) break;
      out.push(b);
    }
    return out;
  }, [layout, view, overscan]);

  // The pinned header: the section you're scrolling through, once its own header has gone by
  const pinned = useMemo(() => {
    if (!grouped) return null;
    let current: Layout['headers'][number] | null = null;
    for (const h of layout.headers) {
      if (h.y + HEADER <= view.top) current = h;
      else break;
    }
    return current;
  }, [grouped, layout, view.top]);

  useImperativeHandle(
    ref,
    () => ({
      element: containerRef.current,
      scrollToIndex(index: number) {
        const block = layout.blocks.find((b) => b.kind === 'row' && b.items.some((it) => it.flat === index));
        const el = containerRef.current;
        if (!block || !el) return;
        const top = el.getBoundingClientRect().top + window.scrollY + block.y;
        if (top < window.scrollY + 80 || top + block.height > window.scrollY + window.innerHeight) {
          window.scrollTo({ top: top - window.innerHeight / 3 });
        }
      },
    }),
    [layout],
  );

  // Selection: click toggles, shift-click extends from the last click, drag selects a box
  const anchor = useRef<number | null>(null);
  const select = useCallback(
    (flatIndex: number, range: boolean) => {
      if (!onSelectionChange) return;
      const next = new Set(selected);
      const id = layout.flat[flatIndex].id;
      if (range && anchor.current !== null) {
        const [lo, hi] = anchor.current < flatIndex ? [anchor.current, flatIndex] : [flatIndex, anchor.current];
        for (let i = lo; i <= hi; i++) next.add(layout.flat[i].id);
      } else if (next.has(id)) next.delete(id);
      else next.add(id);
      anchor.current = flatIndex;
      onSelectionChange(next);
    },
    [layout, onSelectionChange, selected],
  );

  const getItems = useCallback((): SelectItemRect[] => {
    const out: SelectItemRect[] = [];
    for (const b of layout.blocks) {
      if (b.kind !== 'row') continue;
      for (const it of b.items) out.push({ id: layout.flat[it.flat].id, x: it.x, y: b.y, width: it.width, height: it.height });
    }
    return out;
  }, [layout]);

  const { containerProps, rectStyle } = useDragSelect({
    containerRef,
    enabled: selectable,
    selected,
    onChange: (next) => onSelectionChange?.(next),
    getItems,
  });

  const onTileClick = (flatIndex: number) => (e: MouseEvent) => {
    if (selectable) select(flatIndex, e.shiftKey);
    else onItemClick?.(flatIndex, layout.flat[flatIndex]);
  };

  return (
    <div
      ref={containerRef}
      className={cx('jr-gallery', `jr-gallery--${density}`, selectable && 'jr-gallery--selecting', className)}
      style={{ height: layout.height }}
      role="region"
      aria-label={ariaLabel}
      {...(selectable ? containerProps : {})}
    >
      {pinned && (
        <div className="jr-gallery-pin" aria-hidden="true">
          <div className="jr-gallery-header jr-gallery-header--pinned">{allSections[pinned.section].header}</div>
        </div>
      )}
      {visible.map((b) =>
        b.kind === 'header' ? (
          <div key={`h-${allSections[b.section].id}`} className="jr-gallery-header" style={{ top: b.y, height: b.height }}>
            {allSections[b.section].header}
          </div>
        ) : (
          b.items.map((it) => {
            const item = layout.flat[it.flat];
            const isSelected = selected.has(item.id);
            return (
              <Tile
                key={String(item.id)}
                item={item}
                style={{ top: b.y, left: it.x, width: it.width, height: it.height }}
                selectable={selectable}
                selected={isSelected}
                onClick={onTileClick(it.flat)}
                overlay={renderOverlay?.(item)}
              />
            );
          })
        ),
      )}
      {rectStyle && <div className="jr-select-rect" style={rectStyle} />}
    </div>
  );
});

const EMPTY: ReadonlySet<GalleryId> = new Set();

function Tile({
  item,
  style,
  selectable,
  selected,
  onClick,
  overlay,
}: {
  item: GalleryItem;
  style: React.CSSProperties;
  selectable: boolean;
  selected: boolean;
  onClick: (e: MouseEvent) => void;
  overlay?: ReactNode;
}) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <button
      type="button"
      className="jr-gallery-tile"
      style={{ ...style, background: item.placeholder ?? 'var(--jr-color-surface)' }}
      onClick={onClick}
      aria-label={item.alt}
      aria-pressed={selectable ? selected : undefined}
      data-selected={selected || undefined}
      data-select-id={String(item.id)}
    >
      <img
        ref={imgRef}
        src={item.src}
        srcSet={item.srcSet}
        sizes={item.sizes}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        data-loaded={loaded || undefined}
        onLoad={() => setLoaded(true)}
      />
      {overlay && (
        <span className="jr-gallery-overlay" aria-hidden="true">
          {overlay}
        </span>
      )}
      {selectable && (
        <span className="jr-gallery-check" aria-hidden="true">
          {selected && <CheckIcon size="sm" />}
        </span>
      )}
    </button>
  );
}
