<script setup lang="ts">
import Chart from 'primevue/chart';
import { ref, onMounted, watch } from 'vue';
import { getHistoricalRates } from '@/services/historicalRates';
import { useCurrencyStore } from '@/stores/currency';

const store = useCurrencyStore();

type Range = 'weekly' | 'monthly' | 'yearly';
const range = ref<Range>('weekly');

const chartData = ref();
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { ticks: { color: '#E8E8E8' }, grid: { color: 'transparent' } },
    y: { ticks: { color: '#E8E8E8' }, grid: { color: '#484848' } }
  }
};

const RANGE_LIMITS: Record<Range, number> = {
  weekly: 7,
  monthly: 30,
  yearly: 365
};

async function loadChart() {
  const end = new Date().toISOString().slice(0, 10);

  const data = await getHistoricalRates(store.baseCurrency, ['USD'], '2025-01-01', end);
  const targetSymbol = store.baseCurrency === 'USD' ? 'CHF' : 'USD';

  const sortedRates = Object.entries(data.rates).sort(
    ([a], [b]) => new Date(a).getTime() - new Date(b).getTime()
  );

  const limit = RANGE_LIMITS[range.value];
  const slicedRates = sortedRates.slice(-limit);

  chartData.value = {
    labels: slicedRates.map(([date]) => date),
    datasets: [
      {
        data: slicedRates.map(([, val]) => val[targetSymbol]),
        borderColor: '#9B6BFF',
        backgroundColor: '#9B6BFF',
        tension: 0,
        fill: false,
        pointRadius: 8,
        pointBackgroundColor: '#181818',
        pointBorderColor: '#9B6BFF',
        pointBorderWidth: 2
      }
    ]
  };
}

watch([() => store.baseCurrency, range, () => store.refreshCounter], loadChart)
onMounted(loadChart);
</script>

<template>
  <div class="my-12 lg:my-20 bg-gradient-to-br from-gradient-start via-gradient-center to-gradient-end py-4 px-4 lg:py-8 lg:px-10">
    <div class="flex flex-col md:flex-row justify-between md:items-center mb-6">
      <div class="flex flex-col pb-6 font-secondary">
        <p class="text-xl font-light mb-2 text-lighter">Statistics</p>
        <strong class="text-2xl text-light">Historical Data</strong>
      </div>

      <div class="flex gap-2 p-2 mb-6 max-w-min bg-gradient-to-br from-gradient-start via-gradient-center to-gradient-end">
        <button
          v-for="option in (['monthly', 'weekly', 'yearly'] as Range[])"
          :key="option"
          @click="range = option"
          class="px-5 py-1 transition"
          :class="range === option ? 'bg-gradient-to-r from-green to-lime text-dark' : 'text-light'"
        >
          {{ option.charAt(0).toUpperCase() + option.slice(1) }}
        </button>
      </div>
    </div>

    <div class="h-[450px]">
      <Chart type="line" :data="chartData" :options="chartOptions" pt:root="h-[90%]" />
    </div>
  </div>
</template>
