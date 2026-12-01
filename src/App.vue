<script setup lang="ts">
import { onMounted } from 'vue';
import AppHeader from '@/components/AppHeader.vue';
import ConverterCard from '@/components/ConverterCard.vue';
import HistoricalChart from '@/components/HistoricalChart.vue';
import MarketOverview from '@/components/MarketOverview.vue';
import RatesCard from '@/components/RatesCard.vue';
import { dateText } from '@/domain/rates';
import { useCurrencyStore } from '@/stores/currency';

const store = useCurrencyStore();
onMounted(() => {
  void store.refresh(false);
});
</script>

<template>
  <a class="skip-link" href="#overview">Skip to overview</a>
  <AppHeader />
  <main id="overview" class="shell workspace">
    <div class="overview-heading">
      <div>
        <h1>Currency overview</h1>
        <p class="muted">European Central Bank reference rates</p>
      </div>
      <div class="data-status">
        <span class="muted small" role="status">
          <template v-if="store.error">{{
            store.publication
              ? 'Refresh failed · last successful response'
              : 'Reference rates unavailable'
          }}</template>
          <template v-else-if="store.loading">Checking for new rates…</template>
          <template v-else-if="store.publication"
            >Published
            <time :datetime="store.publication">{{
              dateText(store.publication, true)
            }}</time></template
          >
        </span>
        <button
          type="button"
          class="button"
          :disabled="store.loading"
          @click="store.refresh()"
        >
          {{ store.error ? 'Retry' : 'Refresh' }}
        </button>
      </div>
    </div>
    <MarketOverview />
    <div class="analysis-grid">
      <HistoricalChart />
      <ConverterCard />
    </div>
    <RatesCard />
  </main>
  <footer class="shell site-footer">
    <p>
      ECB reference rates via
      <a href="https://frankfurter.dev/">Frankfurter</a>. Published on business
      days.
    </p>
    <a href="#overview">Back to overview ↑</a>
  </footer>
</template>
