import { cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BarChart, ChartTooltip, LineChart, StackedBarChart, useChartTheme } from './index';

afterEach(cleanup);

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

const months = [
  { month: '2026-03', groceries: 410, dining: 220 },
  { month: '2026-04', groceries: 380, dining: 260 },
  { month: '2026-05', groceries: 190, dining: 90 },
];

describe('charts', () => {
  it('render a labelled figure without throwing', () => {
    render(
      <>
        <BarChart data={months} xKey="month" series="groceries" label="Groceries by month" />
        <StackedBarChart
          data={months}
          xKey="month"
          series={[{ key: 'groceries' }, { key: 'dining' }]}
          label="Spending by category"
          reference={{ value: 500, label: 'Avg' }}
          isFaded={(_, i) => i === 2}
          patterns
        />
        <LineChart data={months} xKey="month" series={[{ key: 'groceries', stroke: 'dashed' }]} label="Trend" />
      </>,
    );
    expect(screen.getByRole('img', { name: 'Groceries by month' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Spending by category' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Trend' })).toBeTruthy();
  });

  it('useChartTheme returns eight series and the chart colours', () => {
    const { result } = renderHook(() => useChartTheme());
    expect(result.current.series).toHaveLength(8);
    expect(result.current.series.every((c) => typeof c === 'string' && c.length > 0)).toBe(true);
    expect(result.current.grid).toBeTruthy();
    expect(result.current.fontFamily).toBeTruthy();
  });

  it('the tooltip lists series top first with a total', () => {
    render(
      <ChartTooltip
        active
        label="2026-04"
        showTotal
        formatValue={(n) => `$${n}`}
        payload={[
          { name: 'Groceries', value: 380, color: '#fff', dataKey: 'groceries' },
          { name: 'Dining', value: 260, color: '#aaa', dataKey: 'dining' },
        ]}
      />,
    );
    const rows = screen.getAllByRole('listitem');
    expect(rows[0].textContent).toContain('Dining');
    expect(rows[2].textContent).toContain('$640');
  });
});
