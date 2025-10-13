import type { HistoricalRateResponse } from '@/types/exchangeRate';
import chfMock from '@/mocks/historical-CHF.json';
import usdMock from '@/mocks/historical-USD.json';
import eurMock from '@/mocks/historical-EUR.json';

const API_URL = 'https://openexchangerates.org/api/time-series.json';
const APP_ID = 'd7650393737741d99f868d55487ed104';

const mockMap: Record<string, HistoricalRateResponse> = {
  CHF: chfMock,
  USD: usdMock,
  EUR: eurMock,
};

export async function getHistoricalRates(
  base: string,
  symbols: string[] = ['USD'],
  start: string,
  end: string
): Promise<HistoricalRateResponse> {
  const url = `${API_URL}?app_id=${APP_ID}&base=${base}&symbols=${symbols.join(',')}&start=${start}&end=${end}`
  
  try {
    const res = await fetch(url);

    if (!res.ok) {
      return mockMap[base] || chfMock;
    }
    return res.json();
  } catch(err) {
    console.error(`failed to fetch historical rates: ${err}`);
    return mockMap[base] || chfMock;
  }
}