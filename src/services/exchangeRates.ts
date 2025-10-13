import type { ExchangeRateResponse } from "@/types/exchangeRate";

const API_URL = "https://openexchangerates.org/api/latest.json";
const APP_ID = "d7650393737741d99f868d55487ed104";

export async function getLatestRates(
  base: string,
): Promise<{ base: string; rates: Record<string, number>; timestamp: number }> {
  const url = `${API_URL}?app_id=${APP_ID}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`failed to fetch rates: ${res.statusText}`);
  }

  const data: ExchangeRateResponse = await res.json();
  const baseRate = data.rates[base];

  const rates = Object.fromEntries(
    Object.entries(data.rates).map(([currency, value]) => [
      currency,
      value / baseRate,
    ]),
  );

  return {
    base,
    rates,
    timestamp: data.timestamp,
  };
}
