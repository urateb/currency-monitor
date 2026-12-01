<script setup lang="ts">
import { useCurrencyStore } from '@/stores/currency';
const store = useCurrencyStore();
const logoUrl = import.meta.env.BASE_URL + 'img/currency-monitor.svg';
</script>

<template>
  <header class="app-header">
    <div class="shell header-content">
      <a href="#overview" class="brand"
        ><img :src="logoUrl" width="24" height="24" alt="" />Currency Monitor</a
      >
      <nav aria-label="Main navigation">
        <a href="#overview" class="nav-overview">Overview</a>
        <a href="#history">Historical rates</a>
        <a href="#market">Market</a>
      </nav>
      <div class="header-actions">
        <button
          type="button"
          class="button"
          :aria-label="
            store.theme === 'dark'
              ? 'Switch to light theme'
              : 'Switch to dark theme'
          "
          @click="store.theme = store.theme === 'dark' ? 'light' : 'dark'"
        >
          {{ store.theme === 'dark' ? 'Light' : 'Dark' }}
        </button>
        <a class="button github" href="https://github.com/urateb/valora"
          >GitHub <span aria-hidden="true">↗</span></a
        >
      </div>
    </div>
  </header>
</template>
