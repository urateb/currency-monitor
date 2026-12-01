import { BASE } from '@/domain/rates';
import { fetchRates } from './exchangeRates';

export function getHistoricalRates(
  window: { from: string; to: string },
  codes?: string[],
  force = false,
) {
  const quotes = codes
    ?.filter((code) => code !== BASE)
    .sort()
    .join(',');
  return fetchRates({ ...window, ...(quotes && { quotes }) }, force);
}
