import { forwardRef, useCallback, useEffect, useRef, useState, version, type ImgHTMLAttributes, type ReactNode, type SyntheticEvent } from 'react';
import { cx } from '../utils';

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'loading'> {
  /** Required. Describe the photo; `""` only when it's purely decorative. */
  alt: string;
  /**
   * The first photo on a page: loads at once, at high priority, and shows the moment it
   * arrives, with no fade. Every other photo loads as it's scrolled to and fades in.
   */
  priority?: boolean;
  /** Crops to this shape, e.g. `"3 / 2"` or `1.5`. The photo covers the frame. */
  ratio?: string | number;
  /** With `ratio`: which part stays in frame, as a CSS `object-position` (`"50% 20%"`). */
  focus?: string;
  /**
   * A CSS colour shown in the frame until the photo arrives, usually the photo's dominant
   * colour: the page holds the photo's place and mood instead of a blank.
   */
  placeholder?: string;
  /**
   * A small, already-loaded copy (the grid thumbnail) shown at once underneath; the full
   * photo fades in over it. For opening a photo from a grid without a blank moment.
   */
  lowSrc?: string;
  /** Glyphs in the top-right corner, over the photo: `<StarFilledIcon />`, `<LockIcon />`. Give them labels. */
  overlay?: ReactNode;
}

// React 19 knows fetchPriority; React 18 passes the attribute through only in lowercase
const fetchPriorityProp = (value: 'high') =>
  (version.startsWith('18') ? { fetchpriority: value } : { fetchPriority: value }) as Record<string, string>;

/**
 * A photo that fades in over `duration.photo` once it has loaded, so nothing pops in
 * half-drawn. Passes `srcSet` and `sizes` through for responsive copies. Under
 * `prefers-reduced-motion` it appears without the fade.
 *
 * @example
 * <Image src="/images/miami-01.jpg" srcSet="/images/miami-01-1290.webp 1290w, /images/miami-01.jpg 2400w"
 *   sizes="(max-width: 600px) 100vw, 66vw" alt="A Testarossa under a parking garage light" ratio="3 / 2" />
 */
export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(
  { priority = false, ratio, focus, placeholder, lowSrc, overlay, className, style, onLoad, alt, ...rest },
  ref,
) {
  const [loaded, setLoaded] = useState(false);
  const local = useRef<HTMLImageElement | null>(null);

  const setRef = useCallback(
    (el: HTMLImageElement | null) => {
      local.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  // A cached photo can finish loading before React attaches onLoad
  useEffect(() => {
    const img = local.current;
    if (img && img.complete && img.naturalWidth !== 0) setLoaded(true);
  }, []);

  const handleLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    setLoaded(true);
    onLoad?.(e);
  };

  const img = (
    <img
      {...rest}
      ref={setRef}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority ? fetchPriorityProp('high') : {})}
      onLoad={handleLoad}
      className={cx('jr-image', !priority && 'jr-image--fade', loaded && 'is-loaded', ratio != null && 'jr-image--cover', className)}
      style={focus ? { objectPosition: focus, ...style } : style}
    />
  );

  const framed = ratio != null || placeholder != null || lowSrc != null || overlay != null;
  if (!framed) return img;
  return (
    <span
      className={cx('jr-image-frame', ratio == null && 'jr-image-frame--natural')}
      style={{ aspectRatio: ratio != null ? String(ratio) : undefined, background: placeholder }}
    >
      {lowSrc && (
        <img
          src={lowSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="jr-image-low"
          style={focus ? { objectPosition: focus } : undefined}
        />
      )}
      {img}
      {overlay != null && <span className="jr-image-overlay">{overlay}</span>}
    </span>
  );
});
