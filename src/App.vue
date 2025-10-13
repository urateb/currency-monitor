<script setup lang="ts">
import AppHeader from '@/components/AppHeader.vue'
import HeroSection from '@/components/HeroSection.vue'
import HistoricalChart from '@/components/HistoricalChart.vue';
</script>

<template>
  <div class="min-h-screen bg-dark pb-20">
    <div class="container mx-auto px-4">
      <AppHeader />
      <HeroSection />
      <HistoricalChart />
    </div>
  </div>
</template>

<style scoped></style>
