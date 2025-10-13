# Valora - Currency Data & History Tracker

This is a small Vue 3 + TypeScript project built with PrimeVue and Pinia.  
It shows exchange rates, a balance card and a historical chart with different ranges (weekly, monthly, yearly).  

## Features
- Switch between currencies (CHF, USD, EUR).
- Shows balance converted to the selected base currency.
- Paginated list of exchange rates.
- Historical chart with weekly, monthly, and yearly ranges.
- Refresh button to re-fetch latest rates and update the UI.
- Fallback to mock data if the API fails.

## Tech Stack
- Vue 3 (script setup + TypeScript)
- TailwindCSS (styling)
- PrimeVue (UI components like Select, Paginator, Chart)
- Pinia (state management)
- Playwright (end-to-end testing)

## Development
Install dependencies:
```bash
npm install
```

Build the app:
```bash
npm run build
```

Run the app:
```bash
npm run dev
```

Run the tests:
```bash
npm run test:e2e
```

Run ESLint:
```bash
npm run lint
```

## Notes

The latest exchange rates are fetched from the [Open Exchange Rates API](https://docs.openexchangerates.org/reference/api-introduction). Historical data is mocked using local JSON files.

## Preview

![App Screenshot](./public/img/app-screenshot.png)
