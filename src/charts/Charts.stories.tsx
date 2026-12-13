import type { Meta, StoryObj } from '@storybook/react';
import { Legend } from '../components/Legend';
import { formatMoney, formatMonth } from '../lib/format';
import { averageSpend, categories, months, projection } from '../stories/dimeData';
import { BarChart, LineChart, StackedBarChart } from './index';

const meta = {
  title: 'Charts/Bar and line',
  parameters: {
    docs: {
      description: {
        component:
          'joyride/charts: Joyride’s look for Recharts 2.x. Square bars, dotted horizontal gridlines, no axis lines, quiet ticks, and the panel tooltip. Colours come from the theme’s chart palette (grays in Halftone) and follow the mode. Install recharts to use it; nothing else in Joyride loads it.',
      },
    },
  },
} satisfies Meta;

export default meta;

const money = (n: number) => formatMoney(n, { compact: n >= 1000 });
const isCurrent = (d: Record<string, unknown>) => d.month === '2026-05';
const series = categories.map((c, i) => ({ key: c.key, label: c.label, tone: c.tone ?? i + 1 }));

/** Spending by category, with the average as a dashed line and the current, incomplete month faded. */
export const StackedByCategory: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 900 }}>
      <StackedBarChart
        data={months}
        xKey="month"
        series={series}
        label="Spending by category, June 2025 to May 2026"
        formatValue={money}
        formatLabel={(m) => formatMonth(String(m))}
        reference={{ value: averageSpend, label: `Avg ${formatMoney(averageSpend)}` }}
        isFaded={isCurrent}
        tooltipNote={(d) => (d && isCurrent(d) ? 'In progress' : null)}
      />
      <Legend items={series.map((s) => ({ label: s.label, tone: s.tone as 1 }))} />
    </div>
  ),
};

/** The same chart with textures, so series can be told apart without colour. Recommended in Halftone. */
export const WithPatterns: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 900 }}>
      <StackedBarChart
        data={months}
        xKey="month"
        series={series.slice(0, 4)}
        label="Top four categories by month"
        formatValue={money}
        formatLabel={(m) => formatMonth(String(m))}
        patterns
      />
    </div>
  ),
};

/** One series. Click a bar to drill in. */
export const SingleSeries: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 900 }}>
      <BarChart
        data={months}
        xKey="month"
        series={[{ key: 'groceries', label: 'Groceries' }]}
        label="Groceries by month"
        formatValue={money}
        formatLabel={(m) => formatMonth(String(m))}
        onBarClick={(d) => console.log('drill into', d.month)}
      />
    </div>
  ),
};

/** A FIRE-style projection: projected solid, actual dotted, the target dashed. */
export const Projection: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 900 }}>
      <LineChart
        data={projection}
        xKey="year"
        label="Invested balance, projected to 2041, against a $750k target"
        formatValue={(n) => formatMoney(n, { compact: true })}
        series={[
          { key: 'projected', label: 'Projected' },
          { key: 'actual', label: 'Actual', stroke: 'dotted', tone: 3 },
          { key: 'target', label: 'Target', stroke: 'dashed', tone: 5 },
        ]}
      />
    </div>
  ),
};
