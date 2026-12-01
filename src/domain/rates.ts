import type { ExchangeRate } from '../types/exchangeRate.ts';

export const BASE = 'EUR';
export const PERIODS = {
  '1W': 7,
  '1M': 30,
  '3M': 90,
  '6M': 180,
  '1Y': 365,
} as const;
export type Period = keyof typeof PERIODS;
export type Point = { date: string; rate: number };
export type Snapshot = Map<string, Map<string, number>>;

export function dateWindow(days: number, now = new Date()) {
  const start = new Date(now);
  start.setUTCDate(start.getUTCDate() - days);
  return {
    from: start.toISOString().slice(0, 10),
    to: now.toISOString().slice(0, 10),
  };
}

export function groupRates(rows: ExchangeRate[]): Snapshot {
  const dates: Snapshot = new Map();
  for (const { date, quote, rate } of rows) {
    const rates = dates.get(date) ?? new Map([[BASE, 1]]);
    rates.set(quote, rate);
    dates.set(date, rates);
  }
  return dates;
}

export function crossRate(
  rates: ReadonlyMap<string, number>,
  from: string,
  to: string,
) {
  const source = rates.get(from);
  const target = rates.get(to);
  return source && target ? target / source : undefined;
}

export function series(dates: Snapshot, from: string, to: string): Point[] {
  return [...dates]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([date, rates]) => {
      const rate = crossRate(rates, from, to);
      return rate === undefined ? [] : [{ date, rate }];
    });
}

export function movement(first: number, last: number) {
  return last / first - 1;
}

const displayNames = new Intl.DisplayNames(undefined, { type: 'currency' });
export const currencyName = (code: string) => displayNames.of(code) ?? code;
export const rateText = (rate: number) => rateFormat.format(rate);
export const percentText = (value: number) => percentFormat.format(value);
const rateFormat = new Intl.NumberFormat(undefined, {
  maximumSignificantDigits: 6,
});
const percentFormat = new Intl.NumberFormat(undefined, {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 2,
});
export const amountText = (value: number, currency: string) =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
  })
    .formatToParts(value)
    .filter((part) => part.type !== 'currency')
    .map((part) => part.value)
    .join('')
    .trim();
export const dateText = (date: string, long = false) =>
  new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    ...(long && { year: 'numeric' }),
    timeZone: 'UTC',
  }).format(new Date(date));

export function convert(input: string, rate: number | undefined) {
  if (
    !/^\d*(?:[.,]\d*)?$/.test(input) ||
    !/\d/.test(input) ||
    rate === undefined
  )
    return undefined;
  const result = Number(input.replace(',', '.')) * rate;
  return Number.isFinite(result) ? result : undefined;
}

export function followSwap(from: string, to: string) {
  return { from: to, to: from };
}

export function validCode(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Z]{3}$/.test(value);
}
