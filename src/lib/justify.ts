// Justified rows, Flickr-style: each row is scaled so its photos exactly fill the width at
// one shared height, close to a target. Pure maths, no React, so it can be tested and reused.

export type JustifyId = string | number;

export interface JustifyInput {
  id: JustifyId;
  /** Natural width and height. Only the ratio matters. */
  width: number;
  height: number;
}

export interface JustifiedItem {
  id: JustifyId;
  /** Position in the input list. */
  index: number;
  x: number;
  width: number;
  height: number;
}

export interface JustifiedRow {
  items: JustifiedItem[];
  /** Top of the row, from `startY`. */
  y: number;
  height: number;
}

export interface JustifyOptions {
  /** Space between photos and between rows, in px. */
  gap?: number;
  /** Where the first row starts. Lets sections stack rows below their headers. */
  startY?: number;
  /** Panoramas and slivers are clamped to these ratios, so one odd scan can't wreck a row. */
  minRatio?: number;
  maxRatio?: number;
}

/**
 * Lays photos out in justified rows. Every row but the last fills `containerWidth` exactly;
 * the last row keeps the target height instead of stretching a few photos across the width.
 *
 * @example
 * const rows = justify(photos, 1200, 240, { gap: 3 });
 * const height = rowsHeight(rows, 3);
 */
export function justify(items: JustifyInput[], containerWidth: number, targetHeight: number, options: JustifyOptions = {}): JustifiedRow[] {
  const { gap = 0, startY = 0, minRatio = 0.33, maxRatio = 3 } = options;
  const rows: JustifiedRow[] = [];
  if (containerWidth <= 0 || targetHeight <= 0) return rows;

  let y = startY;
  let pending: { id: JustifyId; index: number; ratio: number }[] = [];
  let ratioSum = 0;

  const flush = (last: boolean) => {
    if (!pending.length) return;
    const free = containerWidth - gap * (pending.length - 1);
    const fill = free / ratioSum;
    const height = last ? Math.min(targetHeight, fill) : fill;
    let x = 0;
    const rowItems = pending.map((p) => {
      const width = p.ratio * height;
      const item = { id: p.id, index: p.index, x, width, height };
      x += width + gap;
      return item;
    });
    rows.push({ items: rowItems, y, height });
    y += height + gap;
    pending = [];
    ratioSum = 0;
  };

  items.forEach((item, index) => {
    const raw = item.width > 0 && item.height > 0 ? item.width / item.height : 1.5;
    const ratio = Math.min(maxRatio, Math.max(minRatio, raw));
    pending.push({ id: item.id, index, ratio });
    ratioSum += ratio;
    if (ratioSum * targetHeight + gap * (pending.length - 1) >= containerWidth) flush(false);
  });
  flush(true);
  return rows;
}

/** Total height of a set of rows, from the top of the first to the bottom of the last. */
export function rowsHeight(rows: JustifiedRow[]): number {
  if (!rows.length) return 0;
  const last = rows[rows.length - 1];
  return last.y + last.height - rows[0].y;
}

/**
 * Index of the first block whose bottom edge is below `y`, by binary search. Blocks must be
 * sorted by `y`. Used to find the first visible row without scanning thousands.
 */
export function firstBlockBelow(blocks: { y: number; height: number }[], y: number): number {
  let lo = 0;
  let hi = blocks.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (blocks[mid].y + blocks[mid].height < y) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
