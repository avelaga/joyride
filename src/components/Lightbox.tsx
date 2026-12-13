import * as RadixDialog from '@radix-ui/react-dialog';
import { forwardRef, useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useSwipe } from '../hooks/useSwipe';
import { cx } from '../utils';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icon';
import { IconButton } from './IconButton';

export interface LightboxItem {
  /** The full-size image. */
  src: string;
  /** A small, already-cached version (the grid thumbnail). Shown at once, under the full image. */
  lowSrc?: string;
  /** Describes the photo for screen readers. */
  alt: string;
  /** Natural size, so the frame holds its shape before the image loads. */
  width: number;
  height: number;
  /** A line under the photo: what it is. */
  caption?: ReactNode;
  /** Quieter facts beside the caption: film, format, date. */
  meta?: ReactNode;
}

export interface LightboxProps {
  items: LightboxItem[];
  /** The photo on screen. */
  index: number;
  /**
   * Called with the next index on arrows, keys and swipes. The Lightbox keeps no URL state:
   * sync `?photo=` (or anything else) here, and restore it into `index` and `open`.
   */
  onIndexChange: (index: number) => void;
  open: boolean;
  /** Called with `false` on Escape, the close button or a swipe down. Focus returns to what opened it. */
  onOpenChange: (open: boolean) => void;
  /** Buttons for the current photo in the caption bar: download, favourite. Use IconButtons. */
  renderActions?: (item: LightboxItem, index: number) => ReactNode;
  /** Wrap from the last photo to the first. Default false: the ends stop, like a roll of film. */
  loop?: boolean;
  /** Start with the caption bar hidden. The `i` key toggles it either way. */
  defaultCaptionHidden?: boolean;
  className?: string;
}

/**
 * A full-screen photo viewer. The page colour fills the screen and the photo sits in it,
 * whole, never cropped. The small version shows straight away and the full one fades in over
 * it, so nothing is ever half-drawn; the photos either side are loaded ahead.
 *
 * Keys: ← → (or k j) step, Escape closes, i shows or hides the caption bar. On touch, swipe
 * sideways to step and down to close. The counter ("12 / 36") and position are announced.
 *
 * @example
 * <Lightbox items={photos} index={i} onIndexChange={setI} open={open} onOpenChange={setOpen}
 *   renderActions={(p) => <IconButton label="Download original"><DownloadIcon /></IconButton>} />
 */
export const Lightbox = forwardRef<HTMLDivElement, LightboxProps>(function Lightbox(
  { items, index, onIndexChange, open, onOpenChange, renderActions, loop = false, defaultCaptionHidden = false, className },
  ref,
) {
  const count = items.length;
  const item = items[index];
  const [captionHidden, setCaptionHidden] = useState(defaultCaptionHidden);
  const stageRef = useRef<HTMLDivElement>(null);

  const step = useCallback(
    (by: number) => {
      if (!count) return;
      let next = index + by;
      if (loop) next = (next + count) % count;
      if (next < 0 || next >= count) return;
      onIndexChange(next);
    },
    [count, index, loop, onIndexChange],
  );
  const prev = () => step(-1);
  const next = () => step(1);
  const hasPrev = loop ? count > 1 : index > 0;
  const hasNext = loop ? count > 1 : index < count - 1;

  useSwipe(stageRef, { onSwipeLeft: next, onSwipeRight: prev, onSwipeDown: () => onOpenChange(false), enabled: open });

  // Load the neighbours ahead, so stepping shows them at once
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    for (const i of [index - 1, index + 1]) {
      const n = items[loop ? (i + count) % count : i];
      if (n) {
        const img = new window.Image();
        img.decoding = 'async';
        img.src = n.src;
      }
    }
  }, [open, index, items, loop, count]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement;
    if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
    switch (e.key) {
      case 'ArrowLeft':
      case 'k':
        e.preventDefault();
        prev();
        break;
      case 'ArrowRight':
      case 'j':
        e.preventDefault();
        next();
        break;
      case 'i':
        e.preventDefault();
        setCaptionHidden((h) => !h);
        break;
    }
  };

  const position = count ? `${index + 1} / ${count}` : '0 / 0';

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="jr-lightbox-overlay" />
        <RadixDialog.Content
          ref={ref}
          className={cx('jr-lightbox', className)}
          aria-describedby={undefined}
          onKeyDown={onKeyDown}
          data-caption-hidden={captionHidden || undefined}
        >
          <RadixDialog.Title className="jr-visually-hidden">{item ? item.alt : 'Photo viewer'}</RadixDialog.Title>
          <p className="jr-visually-hidden" aria-live="polite" aria-atomic="true">
            {count ? `Photo ${index + 1} of ${count}` : ''}
          </p>

          <div ref={stageRef} className="jr-lightbox-stage">
            {item && <LightboxFrame key={item.src} item={item} />}
            {/* Big, quiet click zones on each side; the IconButtons are the visible, focusable controls */}
            {hasPrev && <div className="jr-lightbox-zone jr-lightbox-zone--prev" aria-hidden="true" onClick={prev} />}
            {hasNext && <div className="jr-lightbox-zone jr-lightbox-zone--next" aria-hidden="true" onClick={next} />}
          </div>

          <div className="jr-lightbox-close">
            <RadixDialog.Close asChild>
              <IconButton label="Close" tooltip={false}>
                <CloseIcon />
              </IconButton>
            </RadixDialog.Close>
          </div>
          <div className="jr-lightbox-nav jr-lightbox-nav--prev">
            <IconButton label="Previous photo" onClick={prev} disabled={!hasPrev}>
              <ChevronLeftIcon />
            </IconButton>
          </div>
          <div className="jr-lightbox-nav jr-lightbox-nav--next">
            <IconButton label="Next photo" onClick={next} disabled={!hasNext}>
              <ChevronRightIcon />
            </IconButton>
          </div>

          <div className="jr-lightbox-bar">
            <div className="jr-lightbox-caption">
              {item?.caption && <span className="jr-lightbox-caption-text">{item.caption}</span>}
              {item?.meta && <span className="jr-lightbox-meta">{item.meta}</span>}
            </div>
            <span className="jr-lightbox-counter" aria-hidden="true">
              {position}
            </span>
            {item && renderActions && <div className="jr-lightbox-actions">{renderActions(item, index)}</div>}
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
});

// One photo: the low-res version straight away, the full one fading in over it once loaded.
// Keyed by src, so stepping starts each photo fresh.
function LightboxFrame({ item }: { item: LightboxItem }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // A cached image may finish before React attaches onLoad
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    // Both images fill the frame with object-fit: contain, so the full one lands exactly on the low one
    <div className="jr-lightbox-frame">
      {item.lowSrc && <img className="jr-lightbox-low" src={item.lowSrc} alt="" aria-hidden="true" decoding="async" />}
      <img
        ref={imgRef}
        className="jr-lightbox-img"
        src={item.src}
        alt={item.alt}
        width={item.width}
        height={item.height}
        decoding="async"
        data-loaded={loaded || undefined}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}
