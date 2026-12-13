import type { ReactNode } from 'react';

export interface ChartTooltipEntry {
  name?: string | number;
  value?: number | string | Array<number | string>;
  color?: string;
  dataKey?: string | number;
  payload?: Record<string, unknown>;
}

export interface ChartTooltipProps {
  /** Supplied by Recharts. */
  active?: boolean;
  /** Supplied by Recharts. */
  payload?: ChartTooltipEntry[];
  /** Supplied by Recharts: the x value under the pointer. */
  label?: string | number;
  /** Formats each value, e.g. `formatMoney`. */
  formatValue?: (value: number) => string;
  /** Formats the heading (the x value), e.g. `formatMonth`. */
  formatLabel?: (label: string | number) => ReactNode;
  /** Adds a total row under the series, for stacked charts. */
  showTotal?: boolean;
  /** A note under the heading for this point, e.g. "In progress" for the current month. */
  note?: (payload: Record<string, unknown> | undefined) => ReactNode;
}

/**
 * The tooltip for Joyride charts: a panel like every other overlay, with the x value as a
 * monospace heading and one row per series (swatch, name, value in tabular figures). Rows run
 * top series first, matching the stack. Pass it to Recharts as `content={<ChartTooltip … />}`.
 */
export function ChartTooltip({ active, payload, label, formatValue, formatLabel, showTotal, note }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const format = (v: unknown) => (typeof v === 'number' ? (formatValue ? formatValue(v) : String(v)) : String(v ?? ''));
  const rows = [...payload].reverse().filter((entry) => entry.value != null);
  const total = rows.reduce((sum, entry) => sum + (typeof entry.value === 'number' ? entry.value : 0), 0);
  const extra = note?.(payload[0]?.payload);

  return (
    <div className="jr-chart-tooltip">
      {label != null && <p className="jr-chart-tooltip-title">{formatLabel ? formatLabel(label) : label}</p>}
      {extra != null && <p className="jr-stat-sub" style={{ margin: '0 0 6px' }}>{extra}</p>}
      <ul className="jr-chart-tooltip-rows">
        {rows.map((entry) => (
          <li key={String(entry.dataKey ?? entry.name)} className="jr-chart-tooltip-row">
            <span className="jr-swatch" aria-hidden="true" style={{ background: entry.color }} />
            <span>{entry.name}</span>
            <span className="jr-chart-tooltip-value">{format(entry.value)}</span>
          </li>
        ))}
        {showTotal && rows.length > 1 && (
          <li className="jr-chart-tooltip-row jr-chart-tooltip-total">
            <span />
            <span>Total</span>
            <span className="jr-chart-tooltip-value">{format(total)}</span>
          </li>
        )}
      </ul>
    </div>
  );
}
