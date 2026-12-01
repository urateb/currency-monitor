# Currency Monitor

Currency Monitor is a browser-based workspace for ECB reference exchange rates. Convert between currencies, inspect historical performance, and track a personal watchlist.

![Dark desktop view showing the market strip, EUR/USD chart, converter, and rates table](docs/dashboard.png)

[Mobile screenshot](docs/mobile.png) · [Light theme screenshot](docs/light.png)

## Features

- Convert in either direction, search currencies by name or code, swap the pair, and copy the result.
- Chart 1 week to 1 year of observations with period movement, low and high, precise tooltips, a data table, and CSV export.
- Search and sort the EUR market table, browse 10 currencies per page, and filter to favorites. Daily changes compare the two latest publications.
- Share a link containing the selected source currency, destination currency, and chart period. Theme and favorites are stored in the browser.

## Local development

Use Node.js 22.12 or later. No API key or environment variables are needed.

```sh
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Architecture

- **Vue, TypeScript, and Pinia** manage shared pair selection, publication data, and preferences. Amount entry, table filters, and presentation state stay local to their components.
- **Chart.js and PrimeVue** provide the historical plot and keyboard-accessible searchable currency selectors. Tailwind supplies the CSS reset and utilities, while custom properties define the visual system.
- **Domain functions** group quotes by publication date and derive cross-rates from same-date EUR reference rates. Amounts are rounded for display after calculation.
- **The service layer** validates API payloads, deduplicates identical in-flight requests, and caches successful results in memory for five minutes. History ignores superseded responses when the user changes the pair or period.

## Checks

```sh
npm run lint
npm run test:unit
npm run build
npx playwright install chromium firefox
npm run test:e2e
```

The Playwright suite uses deterministic fixtures. It covers conversion, keyboard currency search, shared links, CSV export, sorting, favorites, API failures, and responsive layouts from 375px to 1920px. GitHub Actions runs these checks on pushes and pull requests.

## Build and deploy

```sh
npm run build
npm run preview
```

Deploy `dist/` to a static host. The browser connects directly to Frankfurter. The app uses query parameters for chart state and does not require server-side routing.

## Data source and limitations

[Frankfurter](https://frankfurter.dev/) serves the [ECB reference rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html) used by this app. They are published on business days and differ from executable trading or retail conversion prices.

The market table uses EUR as its reference. The converter and chart can display other pairs by dividing two EUR quotes from the same publication date. The chart omits dates without both currency legs. Daily movement compares the two most recent publication dates, and period movement compares the first and last available observations within the selected window.

The app keeps previously loaded values visible after a failed refresh and labels the failed update. Cached rates are session-only. A first visit during a provider outage may have no data.
