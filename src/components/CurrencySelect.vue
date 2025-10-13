<script setup lang="ts">
import { Currency } from '@/types/currency';
import Select from 'primevue/select';

const props = defineProps<{
  modelValue: string;
}>();

const emit = defineEmits(["update:modelValue"]);

const currencies: Currency[]= [
  { name: 'Swiss Franc', code: 'CHF', flag: 'ch' },
  { name: 'US Dollars', code: 'USD', flag: 'us' },
  { name: 'Euro', code: 'EUR', flag: 'eu' },
];

</script>
<template>
  <Select
    :modelValue="currencies.find(c => c.code === props.modelValue)"
    :options="currencies"
    optionLabel="code"
    class="w-30 md:w-[105px]"
    unstyled
    pt:root="flex items-center border border-grey-dark rounded-lg py-2 px-3 cursor-pointer bg-grey-medium"
    pt:overlay="pl-3 pt-1 bg-grey-medium border border-grey-dark rounded-lg"
    @update:modelValue="val => emit('update:modelValue', val.code)"
  >
    <template #value="{ value }">
      <div class="flex items-center text-sm font-tertiary">
        <img
          :alt="value.name"
          src="https://primefaces.org/cdn/primevue/images/flag/flag_placeholder.png"
          :class="`flag mr-2 flag-${value.flag}`"
          style="width: 18px"
        />
        <span>{{ value.code }}</span>
      </div>
    </template>

    <template #option="{ option }">
      <div class="flex items-center text-sm text-light font-tertiary py-1.5 cursor-pointer">
        <img
          :alt="option.name"
          src="https://primefaces.org/cdn/primevue/images/flag/flag_placeholder.png"
          :class="`flag mr-2 flag-${option.flag}`"
          style="width: 18px"
        />
        <span>{{ option.code }}</span>
      </div>
    </template>

    <template #dropdownicon>
      <i class="pi pi-angle-down ml-3 mt-1"></i>
    </template>

  </Select>
</template>

<style scoped></style>