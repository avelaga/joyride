// Number, money and date formatting for data views. Built on Intl, so every function takes
// a locale; the default is the browser's (or en-US on the server).

const defaultLocale = () => (typeof navigator !== 'undefined' && navigator.language) || 'en-US';

export interface MoneyOptions {
  /** ISO currency code. Default 'USD'. */
  currency?: string;
  /** Show cents. Default false: whole units read faster in a dashboard. */
  exact?: boolean;
  /** $1.2k, $3.4M. For axis ticks and tight tiles. */
  compact?: boolean;
  /** Always show the sign: +$40, −$12. For changes. */
  signed?: boolean;
  /** The amount is in cents (integer minor units), as money is usually stored. Default false. */
  cents?: boolean;
  locale?: string;
}

/**
 * Money. Whole units by default ($1,204); `exact` for cents ($1,204.56); `compact` for
 * $1.2k; `signed` for changes (+$40).
 *
 * @example formatMoney(120456, { cents: true, exact: true }) // "$1,204.56"
 */
export function formatMoney(amount: number, options: MoneyOptions = {}): string {
  const { currency = 'USD', exact = false, compact = false, signed = false, cents = false, locale = defaultLocale() } = options;
  const value = cents ? amount / 100 : amount;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : exact ? 2 : 0,
    minimumFractionDigits: compact ? 0 : exact ? 2 : 0,
    signDisplay: signed ? 'exceptZero' : 'auto',
  }).format(value);
}

export interface PercentOptions {
  /** Digits after the point. Default 0. */
  digits?: number;
  /** Always show the sign: +8%. */
  signed?: boolean;
  locale?: string;
}

/**
 * A ratio as a percent: 0.083 → "8%".
 *
 * @example formatPercent(0.083, { signed: true }) // "+8%"
 */
export function formatPercent(ratio: number, options: PercentOptions = {}): string {
  const { digits = 0, signed = false, locale = defaultLocale() } = options;
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    signDisplay: signed ? 'exceptZero' : 'auto',
  }).format(ratio);
}

/**
 * A plain number, shortened: 1,240 → "1.2K".
 *
 * @example formatCompact(1240) // "1.2K"
 */
export function formatCompact(value: number, locale: string = defaultLocale()): string {
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export interface DeltaOptions {
  /** `abs`: the difference (default). `pct`: the change as a share of `previous`. */
  mode?: 'abs' | 'pct';
  /** Format an absolute difference. Default: a signed whole number. */
  format?: (difference: number) => string;
  locale?: string;
}

/**
 * The change between two values, signed: "+40" or "+8%". A percent change from zero has no
 * meaning, so it returns "new" instead of "∞%".
 *
 * @example formatDelta(2140, 1980, { mode: 'pct' }) // "+8%"
 */
export function formatDelta(current: number, previous: number, options: DeltaOptions = {}): string {
  const { mode = 'abs', format, locale = defaultLocale() } = options;
  const difference = current - previous;
  if (mode === 'pct') {
    if (previous === 0) return difference === 0 ? formatPercent(0, { locale }) : 'new';
    return formatPercent(difference / Math.abs(previous), { signed: true, locale });
  }
  return format ? format(difference) : new Intl.NumberFormat(locale, { signDisplay: 'exceptZero', maximumFractionDigits: 0 }).format(difference);
}

export interface MonthOptions {
  /** `short`: "May '26" (default). `long`: "May 2026". `month`: "May". */
  style?: 'short' | 'long' | 'month';
  locale?: string;
}

/** Parses "2026-05" or "2026-05-14" as a local date (Date("2026-05") would be UTC midnight, a day early in the Americas). */
function toDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  const [y, m = '1', d = '1'] = value.split('-');
  return new Date(Number(y), Number(m) - 1, Number(d));
}

/**
 * A month label: "May '26". Accepts a Date or an ISO "2026-05" string.
 *
 * @example formatMonth('2026-05') // "May '26"
 */
export function formatMonth(value: Date | string, options: MonthOptions = {}): string {
  const { style = 'short', locale = defaultLocale() } = options;
  const date = toDate(value);
  const month = new Intl.DateTimeFormat(locale, { month: style === 'long' ? 'long' : 'short' }).format(date);
  if (style === 'month') return month;
  if (style === 'long') return `${month} ${date.getFullYear()}`;
  return `${month} '${String(date.getFullYear()).slice(-2)}`;
}

/**
 * A span of months as years and months: 27 → "2 yr 3 mo".
 *
 * @example formatDuration(27) // "2 yr 3 mo"
 */
export function formatDuration(months: number): string {
  const total = Math.max(0, Math.round(months));
  const years = Math.floor(total / 12);
  const rest = total % 12;
  if (years === 0) return `${rest} mo`;
  if (rest === 0) return `${years} yr`;
  return `${years} yr ${rest} mo`;
}
