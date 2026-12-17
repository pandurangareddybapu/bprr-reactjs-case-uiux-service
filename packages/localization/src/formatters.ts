import type { Locale } from './translator';

const INTL_LOCALE: Record<Locale, string> = { en: 'en-GB', es: 'es-ES' };

export interface Formatters {
  date(iso: string | Date): string;
  dateTime(iso: string | Date): string;
  time(iso: string | Date): string;
  relative(iso: string | Date, now?: Date): string;
  number(value: number, options?: Intl.NumberFormatOptions): string;
  percent(value: number, fractionDigits?: number): string;
}

function toDate(v: string | Date): Date {
  return v instanceof Date ? v : new Date(v);
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/** Locale-aware formatters built on Intl (available in browsers and Hermes). */
export function createFormatters(locale: Locale, timeZone?: string): Formatters {
  const tag = INTL_LOCALE[locale];
  const tz = timeZone ? { timeZone } : {};
  const dateFmt = new Intl.DateTimeFormat(tag, { dateStyle: 'medium', ...tz });
  const dateTimeFmt = new Intl.DateTimeFormat(tag, {
    dateStyle: 'medium',
    timeStyle: 'short',
    ...tz,
  });
  const timeFmt = new Intl.DateTimeFormat(tag, { timeStyle: 'short', ...tz });
  const rtf = new Intl.RelativeTimeFormat(tag, { numeric: 'auto' });

  return {
    date: (v) => dateFmt.format(toDate(v)),
    dateTime: (v) => dateTimeFmt.format(toDate(v)),
    time: (v) => timeFmt.format(toDate(v)),
    relative(v, now = new Date()) {
      const seconds = Math.round((toDate(v).getTime() - now.getTime()) / 1000);
      for (const [unit, size] of RELATIVE_UNITS) {
        if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
      }
      return rtf.format(0, 'minute');
    },
    number: (value, options) => new Intl.NumberFormat(tag, options).format(value),
    percent: (value, fractionDigits = 0) =>
      new Intl.NumberFormat(tag, {
        style: 'percent',
        maximumFractionDigits: fractionDigits,
      }).format(value),
  };
}
