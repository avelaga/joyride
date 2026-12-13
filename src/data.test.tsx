import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DateRangeField,
  Delta,
  Legend,
  Meter,
  MonthField,
  PeriodStepper,
  Stat,
  StatGroup,
  formatCompact,
  formatDelta,
  formatDuration,
  formatMoney,
  formatMonth,
  formatPercent,
} from './data';

afterEach(cleanup);

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

const L = 'en-US';

describe('format', () => {
  it('formats money whole, exact, compact, signed and from cents', () => {
    expect(formatMoney(1204, { locale: L })).toBe('$1,204');
    expect(formatMoney(120456, { cents: true, exact: true, locale: L })).toBe('$1,204.56');
    expect(formatMoney(1240, { compact: true, locale: L })).toBe('$1.2K');
    expect(formatMoney(40, { signed: true, locale: L })).toBe('+$40');
    expect(formatMoney(-12, { signed: true, locale: L })).toBe('-$12');
  });

  it('formats percents, compact numbers and deltas', () => {
    expect(formatPercent(0.083, { locale: L })).toBe('8%');
    expect(formatPercent(0.083, { signed: true, digits: 1, locale: L })).toBe('+8.3%');
    expect(formatCompact(1240, L)).toBe('1.2K');
    expect(formatDelta(2140, 1980, { mode: 'pct', locale: L })).toBe('+8%');
    expect(formatDelta(2140, 1980, { locale: L })).toBe('+160');
    expect(formatDelta(50, 0, { mode: 'pct', locale: L })).toBe('new');
  });

  it('formats months as local dates and durations', () => {
    expect(formatMonth('2026-05', { locale: L })).toBe("May '26");
    expect(formatMonth('2026-01-01', { style: 'long', locale: L })).toBe('January 2026');
    expect(formatMonth(new Date(2025, 11, 3), { style: 'month', locale: L })).toBe('Dec');
    expect(formatDuration(27)).toBe('2 yr 3 mo');
    expect(formatDuration(24)).toBe('2 yr');
    expect(formatDuration(5)).toBe('5 mo');
  });
});

describe('Delta', () => {
  it('spending up is negative when inverted, and says so in words', () => {
    const { container } = render(<Delta current={2140} previous={1980} invert comparedTo="last month" locale={L} />);
    const delta = container.querySelector('.jr-delta')!;
    expect(delta.getAttribute('data-tone')).toBe('negative');
    expect(delta.textContent).toContain('up 8% from last month');
    expect(container.querySelector('.jr-delta-visible')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('a fall in savings is negative; a fall in spending is positive', () => {
    const { container, rerender } = render(<Delta current={900} previous={1000} locale={L} />);
    expect(container.querySelector('.jr-delta')!.getAttribute('data-tone')).toBe('negative');
    rerender(<Delta current={900} previous={1000} invert locale={L} />);
    expect(container.querySelector('.jr-delta')!.getAttribute('data-tone')).toBe('positive');
  });

  it('shows "≈ same" under the threshold, and formats absolute changes', () => {
    const { container, rerender } = render(<Delta current={1010} previous={1000} threshold={0.02} locale={L} />);
    expect(container.querySelector('.jr-delta')!.getAttribute('data-tone')).toBe('neutral');
    expect(container.textContent).toContain('≈ same');
    rerender(<Delta current={1040} previous={1000} mode="abs" format={(n) => formatMoney(n, { locale: L })} locale={L} />);
    expect(container.textContent).toContain('up $40');
  });
});

describe('Stat and Meter', () => {
  it('Stat shows label, value, delta and sub line', () => {
    const { container } = render(
      <StatGroup>
        <Stat label="Spent" value="$2,140" delta={<Delta current={2140} previous={1980} invert />} sub="vs $1,980 in April" />
      </StatGroup>,
    );
    expect(container.querySelector('.jr-stat-group .jr-stat--outlined')).not.toBeNull();
    expect(container.querySelector('.jr-stat-value')?.textContent).toBe('$2,140');
    expect(container.querySelector('.jr-stat-sub')?.textContent).toBe('vs $1,980 in April');
    expect(container.querySelector('.jr-delta')).not.toBeNull();
  });

  it('Meter is a meter with its values and name, clamped visually', () => {
    const { container } = render(
      <Meter value={1200} max={980} label="Groceries" valueText="$1,200" tone={2}>
        $1,200
      </Meter>,
    );
    const meter = screen.getByRole('meter', { name: 'Groceries' });
    expect(meter.getAttribute('aria-valuenow')).toBe('1200');
    expect(meter.getAttribute('aria-valuemax')).toBe('980');
    expect(meter.getAttribute('aria-valuetext')).toBe('$1,200');
    expect((container.querySelector('.jr-meter-fill') as HTMLElement).style.width).toBe('100%');
  });

  it('Legend lists each series with its label', () => {
    render(<Legend items={[{ label: 'Groceries', tone: 1 }, { label: 'Other', tone: 'other', value: '$80' }]} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('$80')).toBeTruthy();
  });
});

describe('date fields', () => {
  it('MonthField is a labelled month input', () => {
    render(<MonthField label="Statement month" defaultValue="2026-05" />);
    const input = screen.getByLabelText('Statement month') as HTMLInputElement;
    expect(input.type).toBe('month');
    expect(input.value).toBe('2026-05');
  });

  it('DateRangeField flags an end before the start, and reports both values', () => {
    const onChange = vi.fn();
    render(<DateRangeField label="Period" type="month" defaultValue={{ from: '2026-03', until: '2026-05' }} onChange={onChange} />);
    expect(screen.getByRole('group', { name: 'Period' })).toBeTruthy();
    const until = screen.getByLabelText('Until');
    expect(until.getAttribute('aria-invalid')).toBeNull();
    fireEvent.change(until, { target: { value: '2026-01' } });
    expect(onChange).toHaveBeenCalledWith({ from: '2026-03', until: '2026-01' });
    expect(until.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText(/Ends before it starts/)).toBeTruthy();
  });
});

describe('PeriodStepper', () => {
  it('names its buttons by unit and disables the end it has reached', () => {
    const onPrevious = vi.fn();
    render(
      <PeriodStepper onPrevious={onPrevious} onNext={() => {}} hasNext={false}>
        May '26
      </PeriodStepper>,
    );
    const previous = screen.getByRole('button', { name: 'Previous month' });
    const next = screen.getByRole('button', { name: 'Next month' });
    expect((next as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(previous);
    expect(onPrevious).toHaveBeenCalled();
    expect(screen.getByRole('group', { name: 'Choose month' }).textContent).toContain("May '26");
  });
});
