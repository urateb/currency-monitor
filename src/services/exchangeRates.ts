import { BASE, validCode } from '@/domain/rates';
import type { ExchangeRate } from '@/types/exchangeRate';

const API_URL = 'https://api.frankfurter.dev/v2/rates';
const TTL = 5 * 60_000;
const cache = new Map<string, { rows: ExchangeRate[]; expires: number }>();
const requests = new Map<string, Promise<ExchangeRate[]>>();

function isRate(value: unknown): value is ExchangeRate {
  if (!value || typeof value !== 'object') return false;
  const row = value as Partial<ExchangeRate>;
  if (typeof row.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.date))
    return false;
  const date = new Date(row.date);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === row.date &&
    row.base === BASE &&
    validCode(row.quote) &&
    typeof row.rate === 'number' &&
    Number.isFinite(row.rate) &&
    row.rate > 0
  );
}

export async function fetchRates(
  params: Record<string, string>,
  force = false,
) {
  const key = new URLSearchParams({
    base: BASE,
    providers: 'ECB',
    ...params,
  }).toString();
  const running = requests.get(key);
  if (running) return running;
  const cached = cache.get(key);
  if (!force && cached && cached.expires > Date.now()) return cached.rows;

  const request = (async () => {
    const response = await fetch(`${API_URL}?${key}`, {
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok)
      throw new Error(`Rate request failed (${response.status})`);
    const rows: unknown = await response.json();
    if (!Array.isArray(rows) || !rows.every(isRate))
      throw new Error('Invalid reference-rate response');
    if (cache.size >= 40) cache.delete(cache.keys().next().value!);
    cache.set(key, { rows, expires: Date.now() + TTL });
    return rows;
  })().finally(() => {
    requests.delete(key);
  });
  requests.set(key, request);
  return request;
}
