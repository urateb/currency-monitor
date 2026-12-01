import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const api = 'https://api.frankfurter.dev/v2/rates?*';
const quotes = {
  USD: 1.25,
  CHF: 0.9,
  GBP: 0.8,
  JPY: 160,
  CAD: 1.5,
  AUD: 1.7,
  DKK: 7.46,
  HKD: 9,
  MXN: 21,
  NOK: 12,
  NZD: 2,
  SEK: 11,
};
const published = '2026-11-30';
const prior = '2026-11-27';

test.beforeEach(async ({ page }) => {
  await page.route(api, async (route) => {
    const params = new URL(route.request().url()).searchParams;
    const codes = params.get('quotes')?.split(',') ?? Object.keys(quotes);
    const from = params.get('from');
    const to = params.get('to');
    const dates = from && to ? [from, to] : [published];
    const points = from && !params.has('quotes') ? [prior, published] : dates;
    await route.fulfill({
      json: points.flatMap((date, index) =>
        codes
          .filter((code) => code in quotes)
          .map((quote) => ({
            date,
            base: 'EUR',
            quote,
            rate:
              quotes[quote as keyof typeof quotes] *
              (points.length > 1 && !index ? 0.8 : 1),
          })),
      ),
    });
  });
});

test('converts a cross pair, edits either side, swaps, and validates the amount', async ({
  page,
}) => {
  await page.goto('/?from=USD&to=CHF');
  const source = page.getByLabel('Amount', { exact: true });
  const destination = page.getByLabel('Converted amount');
  await expect(destination).toHaveValue('72.00');
  await destination.fill('90');
  await expect(source).toHaveValue('125.00');
  await page.getByRole('button', { name: 'Swap' }).click();
  await expect(source).toHaveValue('90');
  await expect(destination).toHaveValue('125.00');
  await expect(page).toHaveURL(/from=CHF&to=USD/);
  await source.fill('-4');
  await expect(source).toHaveAttribute('aria-invalid', 'true');
  await expect(destination).toHaveValue('');
  await source.fill('');
  await expect(source).toHaveAttribute('aria-invalid', 'false');
});

test('finds a destination currency by name and selects it by keyboard', async ({
  page,
}) => {
  await page.goto('/');
  const selector = page.getByRole('combobox', { name: 'Destination currency' });
  await expect(page.getByLabel('Converted amount')).toHaveValue('125.00');
  await selector.press('Enter');
  const search = page.getByRole('searchbox', { name: 'Search currencies' });
  await expect(search).toBeFocused();
  await page.keyboard.type('Swiss');
  await expect(page.getByRole('option')).toHaveCount(1);
  await search.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Converted amount')).toHaveValue('90.00');
  await expect(page).toHaveURL(/to=CHF/);
});

test('restores a shareable pair, changes its timeframe, and exports observations', async ({
  page,
}) => {
  await page.goto('/?from=GBP&to=JPY&period=3M');
  await expect(page.getByText('GBP / JPY', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('button', { name: '3M', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Export CSV' })).toBeEnabled();
  await page.getByRole('button', { name: '1Y', exact: true }).click();
  await expect(page).toHaveURL(/period=1Y/);
  await page.getByRole('button', { name: 'Data table' }).click();
  await expect(
    page.getByRole('region', { name: 'Historical rates' }).getByRole('table'),
  ).toBeVisible();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe('GBP-JPY-1Y.csv');
  expect(await readFile(await file.path(), 'utf8')).toMatch(
    /date,base,quote,rate\n\d{4}-\d{2}-\d{2},GBP,JPY,/,
  );
});

test('sorts and searches the market and persists favorites and theme', async ({
  page,
}) => {
  await page.goto('/');
  const market = page.getByRole('region', { name: 'Currency market' });
  const rows = market.getByRole('rowheader');
  await market.getByRole('button', { name: 'Rate', exact: true }).click();
  await expect(rows.first()).toContainText('JPY');
  const search = market.getByRole('searchbox');
  await search.fill('Swiss');
  await expect(rows).toHaveCount(1);
  await market.getByRole('button', { name: 'Favorite CHF' }).click();
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Switch to dark theme' }),
  ).toBeVisible();
  await market.getByRole('button', { name: 'Favorites 1' }).click();
  await expect(rows).toHaveCount(1);
  await rows.first().getByRole('button').click();
  await expect(page).toHaveURL(/from=EUR&to=CHF/);
  await market.getByRole('button', { name: 'Favorite CHF' }).click();
  await expect(
    market.getByText('Favorite a currency to add it here.'),
  ).toBeVisible();
});

test('reports a failed refresh and retains the previous published rates', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByLabel('Converted amount')).toHaveValue('125.00');
  await page.route(api, (route) => route.fulfill({ status: 503 }));
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expect(
    page.getByText('Refresh failed · last successful response'),
  ).toBeVisible();
  await expect(page.getByText('Showing the previous response.')).toBeVisible();
  await expect(page.getByLabel('Converted amount')).toHaveValue('125.00');
});

test('ignores a delayed history response after selecting another pair', async ({
  page,
}) => {
  let release = () => {};
  const slowRequest = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    (url) =>
      url.hostname === 'api.frankfurter.dev' &&
      url.searchParams.get('quotes') === 'USD',
    async (route) => {
      await slowRequest;
      await route.fallback();
    },
  );
  try {
    await page.goto('/');
    await expect(page.getByText('Loading historical rates…')).toBeVisible();
    await page.getByRole('button', { name: /EUR \/ CHF/ }).click();
    await expect(
      page.getByRole('img', {
        name: 'Historical reference rates for EUR / CHF',
      }),
    ).toBeVisible();
    const original = page.waitForResponse(
      (response) =>
        new URL(response.url()).searchParams.get('quotes') === 'USD',
    );
    release();
    await original;
    await expect(
      page.getByRole('img', {
        name: 'Historical reference rates for EUR / CHF',
      }),
    ).toBeVisible();
  } finally {
    release();
  }
});

for (const [width, axis, direction] of [
  [375, 'y', 1],
  [768, 'y', 1],
  [1024, 'x', -1],
  [1440, 'x', -1],
  [1920, 'x', -1],
] as const) {
  test(`keeps the workspace usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.goto('/');
    await expect(page.getByLabel('Converted amount')).toHaveValue('125.00');
    await expect(
      page.getByRole('img', {
        name: 'Historical reference rates for EUR / USD',
      }),
    ).toBeVisible();
    await expect
      .poll(async () => (await page.locator('canvas').boundingBox())?.height)
      .toBeGreaterThanOrEqual(225);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    const converter = await page.locator('#converter').boundingBox();
    const history = await page.locator('#history').boundingBox();
    expect((history![axis] - converter![axis]) * direction).toBeGreaterThan(0);
  });
}

test('aligns the converter and history panels on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto('/');
  await expect(page.getByLabel('Converted amount')).toHaveValue('125.00');
  await expect(page.locator('canvas')).toBeVisible();

  const converter = await page.locator('#converter').boundingBox();
  const history = await page.locator('#history').boundingBox();
  expect(converter!.y).toBeCloseTo(history!.y);
  expect(converter!.height).toBeCloseTo(history!.height);
});

test('paginates the market in groups of ten and resets after a search', async ({
  page,
}) => {
  await page.goto('/');
  const market = page.getByRole('region', { name: 'Currency market' });
  const pagination = market.getByRole('navigation', {
    name: 'Currency market pages',
  });
  const rows = market.getByRole('rowheader');
  await expect(rows).toHaveCount(10);
  await expect(
    pagination.getByRole('button', { name: 'Previous' }),
  ).toBeDisabled();
  await pagination.getByRole('button', { name: 'Next' }).click();
  await expect(rows).toHaveCount(2);
  await expect(pagination.getByRole('button', { name: 'Next' })).toBeDisabled();
  await market.getByRole('searchbox').fill('CHF');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('CHF');
  await expect(pagination).toBeHidden();
  await market.getByRole('searchbox').clear();
  await expect(rows).toHaveCount(10);
});
