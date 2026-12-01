<script setup lang="ts">
import { computed } from 'vue';
import Select from 'primevue/select';
import { currencyName } from '@/domain/rates';

const model = defineModel<string>({ required: true });
const props = defineProps<{ id: string; codes: string[]; label: string }>();
const options = computed(() =>
  [...new Set([...props.codes, model.value])].sort().map((code) => ({
    code,
    name: currencyName(code),
  })),
);
</script>

<template>
  <Select
    v-model="model"
    :input-id="id"
    :options="options"
    option-label="code"
    option-value="code"
    :filter-fields="['code', 'name']"
    filter
    auto-filter-focus
    filter-placeholder="Search currencies"
    :filter-input-props="{ 'aria-label': 'Search currencies' }"
    :aria-label="label"
    unstyled
    :pt="{
      root: 'currency-select',
      label: 'code',
      dropdown: 'select-chevron',
      overlay: 'select-menu',
      pcFilter: { root: 'field select-search' },
      listContainer: 'select-scroll',
      option: 'select-option',
      emptyMessage: 'select-empty',
    }"
  >
    <template #option="{ option }">
      <span class="code">{{ option.code }}</span
      ><span class="muted">{{ option.name }}</span>
    </template>
  </Select>
</template>
