// Made-up monthly spending, shaped like Dime's: twelve months by category, largest first.
// Not anyone's real data.
export const categories = [
  { key: 'groceries', label: 'Groceries' },
  { key: 'dining', label: 'Dining' },
  { key: 'transport', label: 'Transport' },
  { key: 'shopping', label: 'Shopping' },
  { key: 'subscriptions', label: 'Subscriptions' },
  { key: 'other', label: 'Other', tone: 'other' as const },
];

const base = [412, 268, 184, 156, 64, 90];
const wobble = [1, 0.92, 1.08, 1.15, 0.96, 1.22, 1.04, 0.88, 1.1, 0.97, 1.06, 0.55];

export const months = ['2025-06', '2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05'].map(
  (month, m) => {
    const row: Record<string, string | number> = { month };
    categories.forEach((c, i) => {
      row[c.key] = Math.round(base[i] * wobble[(m + i) % wobble.length] * (m === 11 ? 0.55 / wobble[(m + i) % wobble.length] : 1));
    });
    return row;
  },
);

export const monthTotal = (row: Record<string, string | number>) =>
  categories.reduce((sum, c) => sum + Number(row[c.key] ?? 0), 0);

export const averageSpend = Math.round(months.slice(0, 11).reduce((s, r) => s + monthTotal(r), 0) / 11);

// A FIRE-style projection: invested balance by year, against a target
export const projection = Array.from({ length: 16 }, (_, i) => {
  const year = 2026 + i;
  const projected = Math.round(48000 * Math.pow(1.07, i) + 18000 * ((Math.pow(1.07, i) - 1) / 0.07));
  return { year, projected, actual: i <= 2 ? Math.round(projected * (0.96 + i * 0.02)) : null, target: 750000 };
});
