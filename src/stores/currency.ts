import { defineStore } from 'pinia';
import { computed, ref, shallowRef, watch } from 'vue';
import {
  BASE,
  PERIODS,
  dateWindow,
  groupRates,
  movement,
  validCode,
  type Period,
} from '@/domain/rates';
import { readFavorites } from '@/domain/preferences';
import { fetchRates } from '@/services/exchangeRates';
import { getHistoricalRates } from '@/services/historicalRates';
import type { ExchangeRate } from '@/types/exchangeRate';

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Storage is optional. */
  }
}

export const useCurrencyStore = defineStore('currency', () => {
  const query = new URLSearchParams(location.search);
  const fromParam = query.get('from');
  const toParam = query.get('to');
  const periodParam = query.get('period');
  const from = ref(validCode(fromParam) ? fromParam : BASE);
  const to = ref(validCode(toParam) ? toParam : 'USD');
  if (from.value === to.value) to.value = from.value === 'USD' ? BASE : 'USD';
  const period = ref<Period>(
    periodParam && Object.hasOwn(PERIODS, periodParam)
      ? (periodParam as Period)
      : '1M',
  );
  const theme = ref(
    read('currency-monitor:theme') === 'light' ? 'light' : 'dark',
  );
  const favorites = ref(readFavorites(read('currency-monitor:favorites')));
  const latest = shallowRef<ExchangeRate[]>([]);
  const recent = shallowRef<ExchangeRate[]>([]);
  const loading = ref(false);
  const error = ref(false);
  const recentError = ref(false);
  const generation = ref(0);
  const publication = computed(() =>
    latest.value
      .map((row) => row.date)
      .sort()
      .at(-1),
  );
  const snapshot = computed(
    () =>
      groupRates(latest.value).get(publication.value ?? '') ??
      new Map<string, number>(),
  );
  const recentDates = computed(() =>
    groupRates([...recent.value, ...latest.value]),
  );
  const previousPublication = computed(() =>
    [...recentDates.value.keys()]
      .filter((date) => publication.value && date < publication.value)
      .sort()
      .at(-1),
  );
  const dailyChanges = computed(() => {
    const previous = recentDates.value.get(previousPublication.value ?? '');
    return new Map(
      [...snapshot.value].flatMap(([code, latest]) => {
        const prior = previous?.get(code);
        return prior === undefined
          ? []
          : [[code, movement(prior, latest)] as const];
      }),
    );
  });
  const codes = computed(() => [...snapshot.value.keys()].sort());

  function setPair(source: string, target: string) {
    from.value = source;
    to.value = target;
  }

  function toggleFavorite(code: string) {
    favorites.value = favorites.value.includes(code)
      ? favorites.value.filter((item) => item !== code)
      : [...favorites.value, code];
  }

  async function refresh(force = true) {
    if (loading.value) return;
    if (force) generation.value++;
    loading.value = true;
    const quotes = fetchRates({}, force)
      .then((rows) => {
        error.value = !rows.length;
        if (rows.length) latest.value = rows;
      })
      .catch(() => {
        error.value = true;
      });
    const history = getHistoricalRates(dateWindow(14), undefined, force)
      .then((rows) => {
        recentError.value = !rows.length;
        if (rows.length) recent.value = rows;
      })
      .catch(() => {
        recentError.value = true;
      });
    await Promise.all([quotes, history]);
    loading.value = false;
  }

  watch([from, to, period], () => {
    const url = new URL(location.href);
    url.searchParams.set('from', from.value);
    url.searchParams.set('to', to.value);
    url.searchParams.set('period', period.value);
    history.replaceState(null, '', url);
  });
  watch(
    theme,
    (value) => {
      document.documentElement.dataset.theme = value;
      write('currency-monitor:theme', value);
    },
    { immediate: true },
  );
  watch(favorites, (value) =>
    write('currency-monitor:favorites', JSON.stringify(value)),
  );

  return {
    from,
    to,
    period,
    theme,
    favorites,
    loading,
    error,
    recentError,
    publication,
    snapshot,
    recentDates,
    dailyChanges,
    codes,
    generation,
    setPair,
    toggleFavorite,
    refresh,
  };
});
