import { defineStore } from "pinia";
import { ref } from "vue";

export const useCurrencyStore = defineStore("currency", () => {
  const baseCurrency = ref("CHF");
  const refreshCounter = ref(0);

  function refreshAll() {
    refreshCounter.value++
  }

  return { baseCurrency, refreshCounter, refreshAll };
});
