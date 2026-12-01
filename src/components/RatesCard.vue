<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { BASE, currencyName, percentText, rateText } from '@/domain/rates';
import { useCurrencyStore } from '@/stores/currency';

const store = useCurrencyStore();
const search = ref('');
const favoritesOnly = ref(false);
type Column = 'code' | 'rate' | 'change';
const sort = ref<Column>('code');
const descending = ref(false);

const rows = computed(() => {
  const query = search.value.trim().toLowerCase();
  return store.codes
    .filter(
      (code) =>
        code !== BASE &&
        (!favoritesOnly.value || store.favorites.includes(code)),
    )
    .map((code) => {
      const name = currencyName(code);
      const rate = store.snapshot.get(code)!;
      return { code, name, rate, change: store.dailyChanges.get(code) };
    })
    .filter(({ code, name }) => `${code} ${name}`.toLowerCase().includes(query))
    .sort((a, b) => {
      const key = sort.value;
      if (key === 'code')
        return a.code.localeCompare(b.code) * (descending.value ? -1 : 1);
      const first = a[key];
      const second = b[key];
      if (first === undefined || second === undefined)
        return Number(first === undefined) - Number(second === undefined);
      return (first - second) * (descending.value ? -1 : 1);
    });
});

const pageSize = 10;
const page = ref(1);
const pageCount = computed(() => Math.ceil(rows.value.length / pageSize));
const offset = computed(() => (page.value - 1) * pageSize);
const visibleRows = computed(() =>
  rows.value.slice(offset.value, offset.value + pageSize),
);

watch([search, favoritesOnly, sort, descending], () => {
  page.value = 1;
});
watch(pageCount, (count) => {
  page.value = Math.min(page.value, Math.max(1, count));
});

function order(column: Column) {
  descending.value =
    sort.value === column ? !descending.value : column !== 'code';
  sort.value = column;
}
function sortState(column: Column) {
  return sort.value === column
    ? descending.value
      ? 'descending'
      : 'ascending'
    : undefined;
}
</script>

<template>
  <section id="market" class="market-table" aria-labelledby="market-title">
    <header class="panel-header">
      <div>
        <h2 id="market-title">Currency market</h2>
        <p class="muted small">ECB rates per euro</p>
      </div>
      <div class="table-controls">
        <div class="segmented" role="group" aria-label="Currency list">
          <button
            type="button"
            :aria-pressed="!favoritesOnly"
            @click="favoritesOnly = false"
          >
            All currencies
          </button>
          <button
            type="button"
            :aria-pressed="favoritesOnly"
            @click="favoritesOnly = true"
          >
            Favorites <span class="numeric">{{ store.favorites.length }}</span>
          </button>
        </div>
        <input
          v-model="search"
          type="search"
          class="field"
          aria-label="Search market currencies"
          placeholder="Search name or code"
        />
      </div>
    </header>
    <p v-if="store.recentError" class="panel-note muted small" role="status">
      Some daily changes are unavailable.
    </p>
    <table v-if="rows.length">
      <thead>
        <tr>
          <th scope="col" :aria-sort="sortState('code')">
            <button type="button" @click="order('code')">
              Currency
              <span aria-hidden="true">{{
                sortState('code') === 'ascending'
                  ? '↑'
                  : sortState('code')
                    ? '↓'
                    : '↕'
              }}</span>
            </button>
          </th>
          <th scope="col" class="align-right" :aria-sort="sortState('rate')">
            <button type="button" @click="order('rate')">
              Rate
              <span aria-hidden="true">{{
                sortState('rate') === 'ascending'
                  ? '↑'
                  : sortState('rate')
                    ? '↓'
                    : '↕'
              }}</span>
            </button>
          </th>
          <th scope="col" class="align-right" :aria-sort="sortState('change')">
            <button type="button" @click="order('change')">
              Daily change
              <span aria-hidden="true">{{
                sortState('change') === 'ascending'
                  ? '↑'
                  : sortState('change')
                    ? '↓'
                    : '↕'
              }}</span>
            </button>
          </th>
          <th scope="col" class="favorite-cell">
            <span class="sr-only">Favorite</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in visibleRows"
          :key="row.code"
          :class="{ selected: store.from === BASE && store.to === row.code }"
        >
          <th scope="row">
            <button
              type="button"
              class="market-pair"
              :aria-pressed="store.from === BASE && store.to === row.code"
              @click="store.setPair(BASE, row.code)"
            >
              <span class="code">{{ row.code }}</span
              ><span class="muted currency-name">{{ row.name }}</span>
            </button>
          </th>
          <td class="align-right numeric">{{ rateText(row.rate) }}</td>
          <td
            class="align-right numeric"
            :class="
              row.change === undefined || !row.change
                ? 'muted'
                : row.change > 0
                  ? 'positive'
                  : 'negative'
            "
          >
            {{ row.change === undefined ? '—' : percentText(row.change) }}
          </td>
          <td class="favorite-cell">
            <button
              type="button"
              class="favorite"
              :aria-label="'Favorite ' + row.code"
              :aria-pressed="store.favorites.includes(row.code)"
              @click="store.toggleFavorite(row.code)"
            >
              <span aria-hidden="true">{{
                store.favorites.includes(row.code) ? '★' : '☆'
              }}</span>
            </button>
          </td>
        </tr>
      </tbody>
    </table>
    <p v-else class="panel-note muted" role="status">
      {{
        store.loading
          ? 'Loading currencies…'
          : search
            ? 'No matching currencies.'
            : favoritesOnly
              ? 'Favorite a currency to add it here.'
              : 'No reference rates available.'
      }}
    </p>
    <nav
      v-if="pageCount > 1"
      class="market-pagination"
      aria-label="Currency market pages"
    >
      <p class="muted small numeric" role="status">
        {{ offset + 1 }}–{{ Math.min(offset + pageSize, rows.length) }} of
        {{ rows.length }} currencies
      </p>
      <div class="actions">
        <button
          type="button"
          class="button"
          :disabled="page === 1"
          @click="page--"
        >
          Previous
        </button>
        <button
          type="button"
          class="button"
          :disabled="page === pageCount"
          @click="page++"
        >
          Next
        </button>
      </div>
    </nav>
  </section>
</template>
