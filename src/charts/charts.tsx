import { useId, useRef, type ReactNode } from 'react';
import {
  Bar,
  BarChart as RBarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart as RLineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cx } from '../utils';
import { ChartPatterns, patternId } from './ChartPatterns';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme, type ChartTheme } from './useChartTheme';

type Datum = Record<string, unknown>;

export interface ChartSeries {
  /** The field in each datum that holds this series' value. */
  key: string;
  /** Shown in the tooltip and legend. Default: the key. */
  label?: string;
  /**
   * Its colour: a palette step (1–8) or `other`. Default: by position, so the first series
   * is 1. Assign by rank (largest first) and every chart in a product agrees.
   */
  tone?: number | 'other';
  /** Lines only: `dashed` for targets and projections, `dotted` for actuals. */
  stroke?: 'solid' | 'dashed' | 'dotted';
}

export interface ChartReference {
  /** Where the line sits on the value axis: an average, a target. */
  value: number;
  /** Written at the line's end: "Avg $1,980". */
  label?: string;
}

interface ChartBaseProps {
  data: Datum[];
  /** The field that holds each datum's x value (a month, a category). */
  xKey: string;
  /** What to draw. A single string is one series with that key. */
  series: ChartSeries[] | string;
  /**
   * What the chart shows, for screen readers: "Spending by category, June 2025 to May 2026".
   * The chart is an image to them; pair it with a table or summary for the numbers.
   */
  label: string;
  /** Pixel height. Width fills the container. Default 280. */
  height?: number;
  /** Formats values on the axis and in the tooltip, e.g. `formatMoney`. */
  formatValue?: (value: number) => string;
  /** Formats x values on the axis and in the tooltip heading, e.g. `formatMonth`. */
  formatLabel?: (value: string | number) => string;
  /** A dashed line across the chart: an average, a budget, a target. */
  reference?: ChartReference;
  /**
   * Fill series with textures as well as colours, so they can be told apart without colour.
   * Recommended in Halftone, whose palette is grays.
   */
  patterns?: boolean;
  /** A note in the tooltip for a datum, e.g. "In progress" for the current month. */
  tooltipNote?: (datum: Datum | undefined) => ReactNode;
  className?: string;
}

const normalise = (series: ChartSeries[] | string): ChartSeries[] => (typeof series === 'string' ? [{ key: series }] : series);

function colorOf(theme: ChartTheme, s: ChartSeries, i: number) {
  if (s.tone === 'other') return theme.other;
  const step = typeof s.tone === 'number' ? s.tone - 1 : i;
  return theme.series[step % theme.series.length];
}

function axisProps(theme: ChartTheme) {
  return {
    axisLine: false,
    tickLine: false,
    tick: { fill: theme.axis, fontSize: 11, fontFamily: theme.fontFamily, fontWeight: Number(theme.fontWeight) || 400 },
  } as const;
}

function Frame({ label, height, className, children }: { label: string; height: number; className?: string; children: (theme: ChartTheme, prefix: string) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const theme = useChartTheme(ref);
  const prefix = `jr${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <div ref={ref} role="img" aria-label={label} className={cx('jr-chart', className)} style={{ height }}>
      {children(theme, prefix)}
    </div>
  );
}

function referenceLine(theme: ChartTheme, reference: ChartReference | undefined) {
  if (!reference) return null;
  return (
    <ReferenceLine
      y={reference.value}
      stroke={theme.reference}
      strokeDasharray="4 4"
      ifOverflow="extendDomain"
      label={reference.label ? { value: reference.label, position: 'insideTopRight', fill: theme.axis, fontSize: 11, fontFamily: theme.fontFamily } : undefined}
    />
  );
}

export interface BarChartProps extends ChartBaseProps {
  /** Stack the series into one bar per x value. */
  stacked?: boolean;
  /** Called with the datum and its index when a bar is clicked: drill into a month. */
  onBarClick?: (datum: Datum, index: number) => void;
  /** Draws a datum faded: an incomplete current month, a projection. Say why in `tooltipNote`. */
  isFaded?: (datum: Datum, index: number) => boolean;
}

/**
 * Bars over time or across categories, in Joyride's look: square bars, horizontal dotted
 * gridlines only, no axis lines, quiet ticks, and the panel tooltip. Colours come from the
 * theme's chart palette and follow its modes.
 *
 * @example
 * <BarChart data={months} xKey="month" series="spent" label="Spending by month" formatValue={(n) => formatMoney(n)} formatLabel={formatMonth} />
 */
export function BarChart({
  data,
  xKey,
  series,
  label,
  height = 280,
  formatValue,
  formatLabel,
  reference,
  patterns,
  tooltipNote,
  stacked,
  onBarClick,
  isFaded,
  className,
}: BarChartProps) {
  const list = normalise(series);
  return (
    <Frame label={label} height={height} className={className}>
      {(theme, prefix) => (
        <ResponsiveContainer width="100%" height="100%">
          <RBarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="24%" accessibilityLayer>
            {patterns && <ChartPatterns prefix={prefix} colors={list.map((s, i) => colorOf(theme, s, i))} ink={theme.bg} />}
            <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="1 3" />
            <XAxis dataKey={xKey} {...axisProps(theme)} tickFormatter={formatLabel} interval="preserveStartEnd" />
            <YAxis {...axisProps(theme)} tickFormatter={formatValue} width={56} />
            <Tooltip
              cursor={{ fill: theme.cursor }}
              content={<ChartTooltip formatValue={formatValue} formatLabel={formatLabel} showTotal={stacked} note={tooltipNote} />}
            />
            {list.map((s, i) => {
              const color = colorOf(theme, s, i);
              const fill = patterns ? `url(#${patternId(prefix, i)})` : color;
              return (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label ?? s.key}
                  fill={fill}
                  stackId={stacked ? 'stack' : undefined}
                  isAnimationActive={false}
                  cursor={onBarClick ? 'pointer' : undefined}
                  onClick={onBarClick ? (_: unknown, index: number) => onBarClick(data[index], index) : undefined}
                >
                  {data.map((d, index) => (
                    <Cell key={index} fill={fill} fillOpacity={isFaded?.(d, index) ? 0.4 : 1} />
                  ))}
                </Bar>
              );
            })}
            {referenceLine(theme, reference)}
          </RBarChart>
        </ResponsiveContainer>
      )}
    </Frame>
  );
}

/**
 * BarChart with its series stacked: one bar per x value, split by category, with a total
 * in the tooltip. List series largest first so the biggest category sits at the bottom.
 *
 * @example
 * <StackedBarChart data={months} xKey="month" series={categories} label="Spending by category" reference={{ value: avg, label: 'Avg' }} />
 */
export function StackedBarChart(props: Omit<BarChartProps, 'stacked'>) {
  return <BarChart {...props} stacked />;
}

export type LineChartProps = ChartBaseProps;

const dash = (stroke: ChartSeries['stroke']) => (stroke === 'dashed' ? '6 4' : stroke === 'dotted' ? '1 4' : undefined);

/**
 * Lines over time: projections, balances, rates. Series can be solid, dashed (a target or a
 * projection) or dotted (actuals), so they differ by more than colour.
 *
 * @example
 * <LineChart data={years} xKey="year" label="Net worth projection" series={[{ key: 'projected', label: 'Projected' }, { key: 'target', label: 'Target', stroke: 'dashed' }]} />
 */
export function LineChart({ data, xKey, series, label, height = 280, formatValue, formatLabel, reference, tooltipNote, className }: LineChartProps) {
  const list = normalise(series);
  return (
    <Frame label={label} height={height} className={className}>
      {(theme) => (
        <ResponsiveContainer width="100%" height="100%">
          <RLineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="1 3" />
            <XAxis dataKey={xKey} {...axisProps(theme)} tickFormatter={formatLabel} interval="preserveStartEnd" />
            <YAxis {...axisProps(theme)} tickFormatter={formatValue} width={56} />
            <Tooltip
              cursor={{ stroke: theme.reference, strokeDasharray: '1 3' }}
              content={<ChartTooltip formatValue={formatValue} formatLabel={formatLabel} note={tooltipNote} />}
            />
            {list.map((s, i) => (
              <Line
                key={s.key}
                type="linear"
                dataKey={s.key}
                name={s.label ?? s.key}
                stroke={colorOf(theme, s, i)}
                strokeWidth={s.stroke === 'dotted' ? 2 : 1.5}
                strokeDasharray={dash(s.stroke)}
                strokeLinecap={s.stroke === 'dotted' ? 'round' : 'square'}
                dot={false}
                activeDot={{ r: 3, strokeWidth: 0, fill: colorOf(theme, s, i) }}
                connectNulls
                isAnimationActive={false}
              />
            ))}
            {referenceLine(theme, reference)}
          </RLineChart>
        </ResponsiveContainer>
      )}
    </Frame>
  );
}
