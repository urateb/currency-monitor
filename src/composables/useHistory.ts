import { shallowRef, watch } from 'vue';
import {
  dateWindow,
  groupRates,
  PERIODS,
  series,
  type Point,
} from '@/domain/rates';
import { useCurrencyStore } from '@/stores/currency';
import { getHistoricalRates } from '@/services/historicalRates';

export function useHistory() {
  const store = useCurrencyStore();
  const points = shallowRef<Point[]>([]);
  const loading = shallowRef(false);
  const error = shallowRef(false);
  watch(
    () => [store.from, store.to, store.period, store.generation] as const,
    async ([from, to, period, generation], previous, cleanup) => {
      let current = true;
      cleanup(() => {
        current = false;
      });
      const sameSelection =
        previous?.[0] === from && previous[1] === to && previous[2] === period;
      if (!sameSelection) points.value = [];
      loading.value = true;
      error.value = false;
      try {
        const { from: start, to: end } = dateWindow(PERIODS[period]);
        const rows = await getHistoricalRates(
          { from: start, to: end },
          [...new Set([from, to])],
          sameSelection && generation !== previous[3],
        );
        if (current)
          points.value = series(
            groupRates(
              rows.filter((row) => row.date >= start && row.date <= end),
            ),
            from,
            to,
          );
      } catch {
        if (current) error.value = true;
      } finally {
        if (current) loading.value = false;
      }
    },
    { immediate: true },
  );
  return { points, loading, error };
}
