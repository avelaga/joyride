import { useEffect, useState, type RefObject } from 'react';
import { values } from '../tokens';

export interface ChartTheme {
  /** The eight series colours, in rank order. */
  series: string[];
  /** The "Other" bucket, and faded or incomplete data. */
  other: string;
  grid: string;
  axis: string;
  /** Reference lines: averages, targets. */
  reference: string;
  /** The hover band behind a hovered bar. */
  cursor: string;
  text: string;
  bg: string;
  fontFamily: string;
  /** The interface weight, for axis ticks and labels. */
  fontWeight: string;
}

const viz = values.color.viz as Record<string, string>;

// Halftone dark's values: what charts draw with on the server, before CSS can be read
export const fallbackChartTheme: ChartTheme = {
  series: ['1', '2', '3', '4', '5', '6', '7', '8'].map((k) => viz[k]),
  other: viz.other,
  grid: viz.grid,
  axis: viz.axis,
  reference: viz.reference,
  cursor: viz.cursor,
  text: values.color.text.default,
  bg: values.color.bg,
  fontFamily: values.font.body,
  fontWeight: '400',
};

function read(element: Element): ChartTheme {
  const style = getComputedStyle(element);
  // Custom properties compute with their var() references already substituted
  const get = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  return {
    series: fallbackChartTheme.series.map((f, i) => get(`--jr-color-viz-${i + 1}`, f)),
    other: get('--jr-color-viz-other', fallbackChartTheme.other),
    grid: get('--jr-color-viz-grid', fallbackChartTheme.grid),
    axis: get('--jr-color-viz-axis', fallbackChartTheme.axis),
    reference: get('--jr-color-viz-reference', fallbackChartTheme.reference),
    cursor: get('--jr-color-viz-cursor', fallbackChartTheme.cursor),
    text: get('--jr-color-text', fallbackChartTheme.text),
    bg: get('--jr-color-bg', fallbackChartTheme.bg),
    fontFamily: get('--jr-font-body', fallbackChartTheme.fontFamily),
    fontWeight: get('--jr-weight-ui', fallbackChartTheme.fontWeight),
  };
}

const same = (a: ChartTheme, b: ChartTheme) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The chart colours and type in effect where the chart is. SVG chart libraries need real
 * colour values, not CSS variables, so this reads the resolved tokens and re-reads them when
 * the theme, mode or density changes anywhere up the tree, or when the system switches light
 * and dark (for `data-jr-mode="auto"`).
 *
 * Pass the chart's container to honour a theme or mode set on a section; without it, the
 * page's (<html>) values are used.
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null);
 * const theme = useChartTheme(ref);
 * <Bar fill={theme.series[0]} />
 */
export function useChartTheme(target?: RefObject<Element | null>): ChartTheme {
  const [theme, setTheme] = useState<ChartTheme>(fallbackChartTheme);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const element = () => target?.current ?? document.documentElement;
    const update = () => {
      const next = read(element());
      setTheme((prev) => (same(prev, next) ? prev : next));
    };
    update();

    // A theme or mode attribute can change on any ancestor, so watch the whole document
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      subtree: true,
      attributeFilter: ['data-jr-mode', 'data-jr-theme', 'data-jr-density', 'class', 'style'],
    });
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    media?.addEventListener?.('change', update);
    return () => {
      observer.disconnect();
      media?.removeEventListener?.('change', update);
    };
  }, [target]);

  return theme;
}
