import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Width, e.g. `320` or `"100%"`. Default fills its container. */
  width?: number | string;
  /** Height, e.g. `24`. Use `ratio` instead for media. */
  height?: number | string;
  /** The shape of what will load, e.g. `"3 / 2"` for a card photo. */
  ratio?: string | number;
  /** Names what will appear, centred in faint text: "Photo", "Screen recording". */
  label?: ReactNode;
}

/**
 * Holds the place of something still loading, at its final size, so nothing jumps when it
 * arrives. Not a shimmer: a still frame in the faint dotted line, the way abhi.work marks a
 * screen still to come. Motion is for state and guidance; a placeholder is neither.
 *
 * It's hidden from screen readers. Put `aria-busy="true"` on the region that's loading,
 * and announce the wait with a Spinner if it's long.
 *
 * @example
 * <Skeleton ratio="3 / 2" label="Photo" />
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { width, height, ratio, label, className, style, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      aria-hidden="true"
      className={cx('jr-skeleton', className)}
      style={{ width, height, aspectRatio: ratio != null ? String(ratio) : undefined, ...style }}
    >
      {label != null && <span className="jr-skeleton-label">{label}</span>}
    </div>
  );
});
