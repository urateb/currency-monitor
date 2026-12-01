<script setup lang="ts">
import Chart from 'primevue/chart';
import { computed, ref } from 'vue';
import type { ChartData, ChartOptions, Plugin } from 'chart.js';
import {
  dateText,
  movement,
  percentText,
  PERIODS,
  rateText,
  type Period,
} from '@/domain/rates';
import { useCurrencyStore } from '@/stores/currency';
import { useHistory } from '@/composables/useHistory';

const store = useCurrencyStore();
const { points, loading, error } = useHistory();
const table = ref(false);
const pair = computed(() => `${store.from} / ${store.to}`);
const summary = computed(() => {
  const first = points.value[0];
  const last = points.value.at(-1);
  if (!first || !last) return null;
  const rates = points.value.map((point) => point.rate);
  return {
    first,
    last,
    low: Math.min(...rates),
    high: Math.max(...rates),
    percent: rates.length > 1 ? movement(first.rate, last.rate) : undefined,
    absolute: rates.length > 1 ? last.rate - first.rate : undefined,
  };
});
const palette = computed(() =>
  store.theme === 'light'
    ? { line: '#486887', grid: '#e9e9e6', text: '#666666' }
    : { line: '#8fa6c4', grid: '#292929', text: '#a3a3a3' },
);
const DAY_MS = 86_400_000;
const epochDay = (date: string) => Date.parse(date) / DAY_MS;
const isoDay = (day: number) =>
  new Date(day * DAY_MS).toISOString().slice(0, 10);
const monthLabel = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  year: '2-digit',
  timeZone: 'UTC',
});
const data = computed<ChartData<'line'>>(() => ({
  datasets: [
    {
      label: pair.value,
      data: points.value.map((point) => ({
        x: epochDay(point.date),
        y: point.rate,
      })),
      borderColor: palette.value.line,
      backgroundColor: palette.value.line,
      borderWidth: 1.75,
      pointRadius: points.value.length === 1 ? 3 : 0,
      pointHoverRadius: 4,
    },
  ],
}));
const options = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        title: (items) =>
          items[0]?.parsed.x == null
            ? ''
            : dateText(isoDay(items[0].parsed.x), true),
        label: (item) =>
          `1 ${store.from} = ${rateText(item.parsed.y ?? 0)} ${store.to}`,
      },
    },
  },
  scales: {
    x: {
      type: 'linear',
      ...(summary.value && {
        min:
          epochDay(summary.value.first.date) -
          (points.value.length === 1 ? 1 : 0),
        max:
          epochDay(summary.value.last.date) +
          (points.value.length === 1 ? 1 : 0),
      }),
      grid: { display: false },
      ticks: {
        color: palette.value.text,
        maxRotation: 0,
        maxTicksLimit: 6,
        precision: 0,
        callback: (value) =>
          store.period === '1Y'
            ? monthLabel.format(Number(value) * DAY_MS)
            : dateText(isoDay(Number(value))),
      },
    },
    y: {
      grace: '5%',
      grid: { color: palette.value.grid },
      ticks: {
        color: palette.value.text,
        maxTicksLimit: 6,
        callback: (value) => rateText(Number(value)),
      },
    },
  },
}));
const crosshair: Plugin<'line'> = {
  id: 'rateCrosshair',
  afterDatasetsDraw(chart) {
    const active = chart.getActiveElements()[0];
    if (!active) return;
    const { ctx, chartArea } = chart;
    ctx.save();
    ctx.strokeStyle = palette.value.text;
    ctx.lineWidth = 0.75;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(active.element.x, chartArea.top);
    ctx.lineTo(active.element.x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  },
};

function exportCsv() {
  const csv = [
    'date,base,quote,rate',
    ...points.value.map(
      ({ date, rate }) => `${date},${store.from},${store.to},${rate}`,
    ),
  ].join('\n');
  const url = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
  );
  const download = document.createElement('a');
  download.href = url;
  download.download = `${store.from}-${store.to}-${store.period}.csv`;
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
</script>

<template>
  <section
    id="history"
    class="panel history-panel"
    aria-labelledby="history-title"
  >
    <header class="panel-header">
      <div>
        <h2 id="history-title">Historical rates</h2>
        <p class="chart-pair numeric">{{ pair }}</p>
      </div>
      <div class="segmented" role="group" aria-label="Historical timeframe">
        <button
          v-for="period in Object.keys(PERIODS) as Period[]"
          :key="period"
          type="button"
          :aria-pressed="store.period === period"
          @click="store.period = period"
        >
          {{ period }}
        </button>
      </div>
    </header>
    <dl v-if="summary" id="history-summary" class="history-stats">
      <div>
        <dt>Latest in period</dt>
        <dd>{{ rateText(summary.last.rate) }}</dd>
      </div>
      <div>
        <dt>Period change</dt>
        <dd
          :class="
            !summary.percent
              ? ''
              : summary.percent > 0
                ? 'positive'
                : 'negative'
          "
        >
          {{
            summary.percent === undefined ? '—' : percentText(summary.percent)
          }}
          <span v-if="summary.absolute !== undefined" class="muted small"
            >({{ summary.absolute > 0 ? '+' : ''
            }}{{ rateText(summary.absolute) }})</span
          >
        </dd>
      </div>
      <div>
        <dt>Period low</dt>
        <dd>{{ rateText(summary.low) }}</dd>
      </div>
      <div>
        <dt>Period high</dt>
        <dd>{{ rateText(summary.high) }}</dd>
      </div>
    </dl>
    <div
      v-else-if="loading"
      class="history-stats history-skeleton"
      aria-hidden="true"
    >
      <span v-for="index in 4" :key="index"></span>
    </div>
    <div v-if="error" class="panel-note" role="status">
      Historical rates could not be refreshed.
      <span v-if="summary">Showing the previous response.</span>
      <button type="button" class="button" @click="store.refresh()">
        Retry
      </button>
    </div>
    <div v-if="!summary" class="chart-stage chart-placeholder">
      <p v-if="loading" role="status" class="muted">
        <span class="spinner" aria-hidden="true"></span> Loading historical
        rates…
      </p>
      <p v-else-if="!error" role="status" class="muted">
        No shared observations in this period.
      </p>
    </div>
    <div v-else-if="!table" class="chart-stage">
      <Chart
        type="line"
        :data="data"
        :options="options"
        :plugins="[crosshair]"
        pt:root="chart"
        :canvas-props="{
          role: 'img',
          'aria-label': 'Historical reference rates for ' + pair,
          'aria-describedby': 'history-summary',
        }"
      />
    </div>
    <div
      v-else
      class="history-table"
      tabindex="0"
      aria-label="Historical observations"
    >
      <table>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col" class="align-right">{{ pair }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="point in [...points].reverse()" :key="point.date">
            <td>
              <time :datetime="point.date">{{
                dateText(point.date, true)
              }}</time>
            </td>
            <td class="numeric align-right">{{ rateText(point.rate) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <footer class="chart-footer">
      <span class="muted small"
        ><template v-if="summary"
          >{{ dateText(summary.first.date) }} –
          {{ dateText(summary.last.date, true) }} ·
          {{ points.length }} observations</template
        ></span
      >
      <div class="actions">
        <button
          type="button"
          class="button"
          :disabled="!summary"
          @click="table = !table"
        >
          {{ table ? 'Chart' : 'Data table' }}
        </button>
        <button
          type="button"
          class="button"
          :disabled="!summary"
          @click="exportCsv"
        >
          Export CSV
        </button>
      </div>
    </footer>
  </section>
</template>
