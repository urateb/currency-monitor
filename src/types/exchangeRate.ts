export interface ExchangeRateResponse {
  disclaimer: string;
  license: string;
  timestamp: number;
  base: string;
  rates: Record<string, number>;
}

export interface HistoricalRateResponse {
  disclaimer: string
  license: string
  base: string
  start_date: string
  end_date: string
  rates: {
    [date: string]: {
      [currency: string]: number
    }
  }
}