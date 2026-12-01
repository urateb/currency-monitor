import test from 'node:test';
import assert from 'node:assert/strict';
import {
  amountText,
  convert,
  crossRate,
  dateWindow,
  followSwap,
  groupRates,
  movement,
  series,
} from '../src/domain/rates.ts';
import { readFavorites } from '../src/domain/preferences.ts';

const quotes = new Map([
  ['EUR', 1],
  ['USD', 1.25],
  ['CHF', 0.9],
]);

test('converts through a common EUR snapshot and retains inverse precision', () => {
  const usdChf = crossRate(quotes, 'USD', 'CHF')!;
  const chfUsd = crossRate(quotes, 'CHF', 'USD')!;
  assert.equal(usdChf, 0.72);
  assert.ok(Math.abs(usdChf * chfUsd - 1) < 1e-12);
  assert.equal(convert('100', usdChf), 72);
  assert.equal(convert('0', chfUsd), 0);
  assert.equal(convert('1,5', 2), 3);
});

test('handles empty, invalid, and unsupported conversions', () => {
  for (const value of ['', '-', '-1', '1e4', '1,234.56', 'NaN']) {
    assert.equal(convert(value, 1), undefined);
  }
  assert.equal(crossRate(quotes, 'JPY', 'USD'), undefined);
  assert.equal(convert('5', undefined), undefined);
});

test('swaps the pair and computes signed movements', () => {
  assert.deepEqual(followSwap('USD', 'CHF'), { from: 'CHF', to: 'USD' });
  assert.equal(movement(2, 3), 0.5);
  assert.equal(movement(4, 3), -0.25);
});

test('uses UTC dates and only plots days with both currency legs', () => {
  assert.deepEqual(dateWindow(7, new Date('2024-03-04T00:10:00Z')), {
    from: '2024-02-26',
    to: '2024-03-04',
  });
  const points = series(
    groupRates([
      { date: '2024-03-04', base: 'EUR', quote: 'USD', rate: 1.25 },
      { date: '2024-03-01', base: 'EUR', quote: 'USD', rate: 1.25 },
      { date: '2024-03-01', base: 'EUR', quote: 'CHF', rate: 0.9 },
    ]),
    'USD',
    'CHF',
  );
  assert.deepEqual(points, [{ date: '2024-03-01', rate: 0.72 }]);
});

test('uses currency fraction digits for displayed amounts', () => {
  assert.equal(
    amountText(2, 'USD'),
    new Intl.NumberFormat(undefined, { minimumFractionDigits: 2 }).format(2),
  );
  assert.equal(amountText(200, 'JPY'), new Intl.NumberFormat().format(200));
});

test('restores only distinct valid favorites from storage', () => {
  assert.deepEqual(readFavorites('["USD","USD","JPY",null,"bad"]'), [
    'USD',
    'JPY',
  ]);
  assert.deepEqual(readFavorites('invalid'), []);
  assert.deepEqual(readFavorites(null), []);
});
