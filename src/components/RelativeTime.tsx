import { forwardRef, useEffect, useState, type HTMLAttributes } from 'react';

export interface RelativeTimeProps extends Omit<HTMLAttributes<HTMLTimeElement>, 'children'> {
  /** The moment: a Date, an ISO string, or milliseconds since 1970. */
  date: Date | string | number;
  /** How often to update, in ms. Default 30 000 (30s). `0` never updates. */
  tick?: number;
  /** Past this many days, show the date instead ("12 Mar 2026"). Default 30. */
  maxDays?: number;
  /** Language for the wording. Default: the browser's. */
  locale?: string;
  /** Override the fallback date format. */
  format?: (date: Date) => string;
  /** The current time, for tests and stories. Default `Date.now()`. */
  now?: number;
}

// No weeks: "in 12 days" says more than "in 2 weeks"; days run up to a month.
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

/** "3 minutes ago", "in 12 days", "just now". Exported for places that need the words without the element. */
export function formatRelative(date: Date, now: number, locale?: string): string {
  const seconds = Math.round((date.getTime() - now) / 1000);
  if (Math.abs(seconds) < 45) return seconds <= 0 ? 'just now' : 'in a moment';
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size || unit === 'second') return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(seconds, 'second');
}

/**
 * A moment as "3 minutes ago" or "in 12 days", kept current on a tick. The full date is in
 * the `title` and the `dateTime` attribute; past `maxDays` it shows the date itself.
 *
 * @example
 * <span>Indexed <RelativeTime date={lastScan} /></span>
 */
export const RelativeTime = forwardRef<HTMLTimeElement, RelativeTimeProps>(function RelativeTime(
  { date, tick = 30_000, maxDays = 30, locale, format, now: fixedNow, ...rest },
  ref,
) {
  const [now, setNow] = useState(() => fixedNow ?? Date.now());
  useEffect(() => {
    if (fixedNow != null) {
      setNow(fixedNow);
      return;
    }
    if (!tick) return;
    const id = setInterval(() => setNow(Date.now()), tick);
    return () => clearInterval(id);
  }, [tick, fixedNow]);

  const d = date instanceof Date ? date : new Date(date);
  const full = d.toLocaleString(locale, { dateStyle: 'long', timeStyle: 'short' });
  const days = Math.abs(d.getTime() - now) / 86_400_000;
  const text =
    days > maxDays ? (format ? format(d) : d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })) : formatRelative(d, now, locale);

  return (
    <time {...rest} ref={ref} dateTime={d.toISOString()} title={full}>
      {text}
    </time>
  );
});
