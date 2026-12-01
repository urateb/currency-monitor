<script setup lang="ts">
import { computed } from 'vue';
import { BASE, percentText, rateText, series } from '@/domain/rates';
import { useCurrencyStore } from '@/stores/currency';

const store = useCurrencyStore();
const items = computed(() =>
  ['USD', 'GBP', 'CHF', 'JPY'].map((code) => {
    const points = series(store.recentDates, BASE, code);
    const rates = points.map((point) => point.rate);
    const low = Math.min(...rates);
    const span = Math.max(...rates) - low;
    const path =
      rates.length > 1
        ? rates
            .map(
              (rate, index) =>
                `${(index / (rates.length - 1)) * 72},${span ? 24 - ((rate - low) / span) * 20 : 14}`,
            )
            .join(' ')
        : '';
    const latest = store.snapshot.get(code);
    return { code, latest, change: store.dailyChanges.get(code), path };
  }),
);
</script>

<template>
  <section class="market-strip" aria-label="Major euro pairs">
    <button
      v-for="item in items"
      :key="item.code"
      type="button"
      class="market-item"
      :aria-pressed="store.from === BASE && store.to === item.code"
      @click="store.setPair(BASE, item.code)"
    >
      <span class="code muted">EUR / {{ item.code }}</span>
      <strong class="numeric">{{
        item.latest === undefined ? '—' : rateText(item.latest)
      }}</strong>
      <span
        class="small numeric"
        :class="
          item.change === undefined || !item.change
            ? 'muted'
            : item.change > 0
              ? 'positive'
              : 'negative'
        "
      >
        <span class="sr-only">Since previous publication:</span
        >{{ item.change === undefined ? '—' : percentText(item.change) }}
      </span>
      <svg
        v-if="item.path"
        viewBox="0 0 72 28"
        class="sparkline"
        aria-hidden="true"
      >
        <polyline
          :points="item.path"
          fill="none"
          stroke="currentColor"
          stroke-width="1.4"
        />
      </svg>
    </button>
  </section>
</template>
