<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import CurrencySelect from './CurrencySelect.vue';
import {
  amountText,
  convert,
  crossRate,
  dateText,
  followSwap,
  percentText,
  rateText,
} from '@/domain/rates';
import { useCurrencyStore } from '@/stores/currency';

const store = useCurrencyStore();
const entry = ref('100.00');
const side = ref<'from' | 'to'>('from');
const feedback = ref('');
const rate = computed(() => crossRate(store.snapshot, store.from, store.to));
const dailyChange = computed(() => {
  const source = store.dailyChanges.get(store.from);
  const target = store.dailyChanges.get(store.to);
  return source === undefined || target === undefined
    ? undefined
    : (1 + target) / (1 + source) - 1;
});
const result = computed(() =>
  convert(
    entry.value,
    side.value === 'from' ? rate.value : rate.value && 1 / rate.value,
  ),
);
const invalid = computed(
  () => entry.value !== '' && convert(entry.value, 1) === undefined,
);

function display(field: 'from' | 'to') {
  if (side.value === field) return entry.value;
  return result.value === undefined
    ? ''
    : amountText(result.value, store[field]);
}

function edit(field: 'from' | 'to', event: Event) {
  side.value = field;
  entry.value = (event.target as HTMLInputElement).value;
}

function select(field: 'from' | 'to', code: string) {
  const other = field === 'from' ? 'to' : 'from';
  if (code === store[other]) swap();
  else store[field] = code;
}

function swap() {
  const { from, to } = followSwap(store.from, store.to);
  store.setPair(from, to);
  side.value = side.value === 'from' ? 'to' : 'from';
}

watch([entry, side, () => store.from, () => store.to], () => {
  feedback.value = '';
});

async function copy() {
  if (result.value === undefined) return;
  try {
    await navigator.clipboard.writeText(
      display(side.value === 'from' ? 'to' : 'from'),
    );
    feedback.value = 'Copied';
  } catch {
    feedback.value = 'Clipboard unavailable';
  }
}
</script>

<template>
  <section id="converter" class="converter" aria-labelledby="converter-title">
    <header class="panel-header">
      <h2 id="converter-title">Currency converter</h2>
    </header>
    <div class="converter-fields">
      <template v-for="field in ['from', 'to'] as const" :key="field">
        <button
          v-if="field === 'to'"
          type="button"
          class="swap-currencies"
          aria-label="Swap currencies"
          @click="swap"
        >
          <span aria-hidden="true">⇅</span>
        </button>
        <div class="amount-field">
          <label :for="'amount-' + field">{{
            field === 'from' ? 'Amount' : 'Converted amount'
          }}</label>
          <div class="amount-row">
            <input
              :id="'amount-' + field"
              :value="display(field)"
              inputmode="decimal"
              autocomplete="off"
              placeholder="0"
              :aria-invalid="side === field && invalid"
              :aria-describedby="invalid ? 'amount-error' : undefined"
              @focus="($event.target as HTMLInputElement).select()"
              @input="edit(field, $event)"
            />
            <CurrencySelect
              :id="'currency-' + field"
              :model-value="store[field]"
              :codes="store.codes"
              :label="
                field === 'from' ? 'Source currency' : 'Destination currency'
              "
              @update:model-value="select(field, $event)"
            />
          </div>
        </div>
      </template>
    </div>
    <p v-if="invalid" id="amount-error" class="negative small">
      Enter a non-negative number without grouping separators.
    </p>
    <p v-else-if="!store.loading && rate === undefined" class="muted small">
      No matching rates for this pair on the latest publication date.
    </p>
    <div class="converter-footer">
      <div class="small">
        <p v-if="rate !== undefined" class="numeric">
          1 {{ store.from }} = {{ rateText(rate) }} {{ store.to }}
        </p>
        <p v-if="store.publication" class="muted">
          Published {{ dateText(store.publication, true) }}
        </p>
        <p v-else-if="store.loading" class="muted" role="status">
          Loading reference rates…
        </p>
      </div>
      <button
        type="button"
        class="button"
        :disabled="result === undefined"
        @click="copy"
      >
        Copy result
      </button>
    </div>
    <p role="status" class="muted small">{{ feedback }}</p>
    <dl v-if="rate !== undefined" class="converter-context small">
      <div>
        <dt class="muted">Inverse rate</dt>
        <dd class="numeric">
          1 {{ store.to }} = {{ rateText(1 / rate) }} {{ store.from }}
        </dd>
      </div>
      <div>
        <dt class="muted">Since prior publication</dt>
        <dd
          class="numeric"
          :class="!dailyChange ? '' : dailyChange > 0 ? 'positive' : 'negative'"
        >
          {{ dailyChange === undefined ? '—' : percentText(dailyChange) }}
        </dd>
      </div>
    </dl>
  </section>
</template>
