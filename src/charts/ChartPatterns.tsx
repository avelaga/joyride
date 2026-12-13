// Textures for chart series. Halftone's palette is eight grays, and grays close in value are
// hard to tell apart, by anyone. A texture is a second channel that doesn't depend on seeing
// colour at all: series 1 stays solid, the rest get hatches, dots and grids.

/** The id of series `index`'s pattern (0-based) under a prefix. */
export const patternId = (prefix: string, index: number) => `${prefix}-pattern-${index + 1}`;

const SIZE = 6;
// Line work drawn in the page colour over the series colour, so each texture reads in both modes
const marks: Array<(ink: string) => JSX.Element | null> = [
  () => null, // solid
  (ink) => <path d={`M-1 1 1 -1M0 ${SIZE} ${SIZE} 0M${SIZE - 1} ${SIZE + 1} ${SIZE + 1} ${SIZE - 1}`} stroke={ink} strokeWidth={1} />,
  (ink) => <circle cx={SIZE / 2} cy={SIZE / 2} r={1} fill={ink} />,
  (ink) => <path d={`M0 ${SIZE / 2}H${SIZE}M${SIZE / 2} 0V${SIZE}`} stroke={ink} strokeWidth={1} />,
  (ink) => <path d={`M0 ${SIZE / 2}H${SIZE}`} stroke={ink} strokeWidth={1} />,
  (ink) => <path d={`M${SIZE / 2} 0V${SIZE}`} stroke={ink} strokeWidth={1} />,
  (ink) => <path d={`M-1 ${SIZE - 1} 1 ${SIZE + 1}M0 0 ${SIZE} ${SIZE}M${SIZE - 1} -1 ${SIZE + 1} 1`} stroke={ink} strokeWidth={1} />,
  (ink) => <path d={`M-1 1 1 -1M0 ${SIZE} ${SIZE} 0M${SIZE - 1} ${SIZE + 1} ${SIZE + 1} ${SIZE - 1}M0 0 ${SIZE} ${SIZE}`} stroke={ink} strokeWidth={1} />,
];

export interface ChartPatternsProps {
  /** Unique per chart, so two charts on a page don't share ids. */
  prefix: string;
  /** Series colours, in order (from `useChartTheme().series`). */
  colors: string[];
  /** The ink for the texture lines: the page colour. */
  ink: string;
}

/**
 * SVG `<defs>` with one pattern per series: the series colour, textured. Render it inside a
 * Recharts chart and fill with `url(#…)` from `patternId(prefix, i)`. Joyride's charts do this
 * for you with `patterns`.
 */
export function ChartPatterns({ prefix, colors, ink }: ChartPatternsProps) {
  return (
    <defs>
      {colors.map((color, i) => (
        <pattern key={i} id={patternId(prefix, i)} width={SIZE} height={SIZE} patternUnits="userSpaceOnUse">
          <rect width={SIZE} height={SIZE} fill={color} />
          {marks[i % marks.length](ink)}
        </pattern>
      ))}
    </defs>
  );
}
