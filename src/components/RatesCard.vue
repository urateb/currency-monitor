<script setup lang="ts">
import CurrencySelect from './CurrencySelect.vue';
import Paginator from 'primevue/paginator';
import { getLatestRates } from '@/services/exchangeRates';
import { computed, onMounted, ref, watch } from 'vue';
import { useCurrencyStore } from '@/stores/currency';

const store = useCurrencyStore();

const fixedAmount = ref(150000);
const currentCurrency = ref(store.baseCurrency);
const convertedAmount = ref(fixedAmount.value);

const rates = ref<[string, number][]>([]);
const lastUpdated = ref<string | null>(null);

const first = ref(0);
const rows = ref(3);

const paginatedRates = computed(() => {
  return rates.value.slice(first.value, first.value + rows.value);
});
const isLoading = ref(false);

async function refreshRates() {
  try {
    isLoading.value = true;

    const data = await getLatestRates(store.baseCurrency);

    rates.value = Object.entries(data.rates);

    lastUpdated.value = new Date(data.timestamp * 1000).toLocaleDateString(
      "en-GB",
    );
  
    const entry = rates.value.find(([code]) => {
      return code === currentCurrency.value;
    });
    convertedAmount.value = entry ? fixedAmount.value * entry[1] : 1;

    first.value = 0;
  } catch (err) {
    console.error(err);
  } finally {
    setTimeout(() => {
      isLoading.value = false;
    }, 300);
  }
}
watch([() => store.baseCurrency, () => store.refreshCounter], refreshRates)
onMounted(refreshRates);
</script>

<template>
  <div
    class="rounded-lg py-6 px-4 border border-gradient-start bg-gradient-to-br from-gradient-start via-gradient-center to-gradient-end backdrop-filter backdrop-blur bg-opacity-10"
  >
    <div class="flex gap-2 pb-10 items-center">
      <img src="/img/star.svg" alt="star" class="w-10 h-10" />
      <h4 class="font-secondary font-medium text-lg">AlphaCard</h4>
    </div>
    <p class="opacity-70 text-sm font-light">Amount balance</p>
    <div class="flex items-center pt-4 justify-between">
      <h3 class="lg:text-4xl text-3xl font-bold" data-testid="balance-amount">
        {{ convertedAmount.toFixed(0) }} {{ store.baseCurrency }}
      </h3>
      <CurrencySelect
        data-testid="currency-select"
        v-model="store.baseCurrency"
        @update:modelValue="refreshRates"
      />
    </div>
    <div class="mt-10">
      <div class="flex font-light pb-4 font-secondary text-sm text-light opacity-70">
        <span>Currency</span>
        <span class="ml-auto">Rate</span>
      </div>
      <div
        v-for="[code, rate] in paginatedRates"
        :key="code"
        data-testid="rate-row"
        class="flex justify-between text-lg pb-6"
      >
        <span
          >{{ store.baseCurrency }} <i class="pi pi-arrow-right-arrow-left px-2"></i>
          {{ code }}</span
        >
        <span class="font-medium">{{ rate.toFixed(2) }}</span>
      </div>
    </div>
    <div class="mt-5">
      <Paginator
        v-model:first="first"
        :rows="rows"
        :totalRecords="9" 
        template="PrevPageLink PageLinks NextPageLink"
        unstyled
        :pt="{
          root: { class: 'flex justify-end mr-4 my-6 font-tertiary text-sm' },
          content: { class: 'flex gap-4 items-center' },
          prev: { class: 'flex items-center justify-center w-8 h-8 rounded-md text-pagination-grey hover:text-light transition disabled:opacity-40' },
          next: { class: 'flex items-center justify-center w-8 h-8 rounded-md text-pagination-grey hover:text-light transition disabled:opacity-40' },
          pages: { class: 'flex gap-2' },
          page: ({ context }) => ({
            class: [
              'flex items-center justify-center rounded-md transition',
              context.active
                ? 'w-8 h-8 border border-grey-dark bg-grey-medium text-white font-medium'
                : 'w-8 h-8 text-pagination-grey hover:text-light'
            ]
          })
        }"
      />
    </div>
    <div class="flex flex-col mt-10 text-xs opacity-70">
      <button
        class="w-full flex justify-center items-center border border-lime py-6 text-lg font-semibold rounded-md text-lime hover:opacity-70 transition"
        @click="store.refreshAll()"
      >
        <span v-if="!isLoading" class="text-lime">Refresh Rates</span>
        <img v-else src="/img/loading.svg" alt="loading" class="animate-spin h-6 w-6">
      </button>
      <p class="pt-10 opacity-50 text-sm">Last updated: {{ lastUpdated }}</p>
    </div>
  </div>
</template>

<style scoped></style>
