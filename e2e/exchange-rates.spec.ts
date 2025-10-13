import { test, expect } from '@playwright/test';

test.describe('Currency Exchanger', () => {
    test('updates balance when base currency changes', async ({ page }) => {
        await page.goto('/');

        await expect(page.getByTestId('balance-amount')).toContainText('CHF');
        await page.getByTestId('currency-select').click();
        await page.getByRole('option', { name: 'USD' }).click();
        await expect(page.getByTestId('balance-amount')).toContainText('USD');
    });

    test('pagination works', async ({ page }) => {
        await page.goto('/');

        const activePage = page.locator('button[aria-current="page"]');
        await expect(activePage).toHaveText('1');

        const rateRows = page.locator('[data-testid="rate-row"]');
        await expect(rateRows).toHaveCount(3);

        await page.getByRole('button', { name: 'Next Page' }).click();

        await expect(page.locator('button[aria-current="page"]')).toHaveText('2');

        await expect(rateRows).toHaveCount(3);

        await page.getByRole('button', { name: 'Previous Page' }).click();
        await expect(page.locator('button[aria-current="page"]')).toHaveText('1');
    });

    test('falls back to mock historical data on API error', async ({ page }) => {
        await page.route('**/time-series.json*', route => {
            route.fulfill({
            status: 403,
            contentType: 'application/json',
            body: '{}',
            });
        });

        await page.goto('/');

        const chart = page.locator('canvas');

        await expect(chart).toBeVisible();

        const statsSection = page.locator('text=Historical Data');
        await expect(statsSection).toBeVisible();
    });

    test('disables Next button on last pagination page', async ({ page }) => {
        await page.goto('/');

        const nextButton = page.getByRole('button', { name: 'Next Page' });

        while (await nextButton.isEnabled()) {
            await nextButton.click();
        }

        await expect(nextButton).toBeDisabled();

        const activePage = page.locator('button[aria-current="page"]');
        await expect(activePage).toHaveText(/\d+/);
    });
});
