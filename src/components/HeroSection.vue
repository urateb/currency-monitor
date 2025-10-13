<script setup lang="ts">
import RatesCard from './RatesCard.vue';
</script>

<template>
  <section class="flex flex-col md:flex-row gap-10 lg:gap-0 pt-10 md:pt-20 mx-auto md:px-6 lg:px-14 max-w-[90%] md:max-w-6xl">
    <div class="flex flex-col font-secondary text-light w-full md:w-3/5">
      <h1 class="font-medium text-4xl lg:text-[72px] pb-10 leading-tight">
        Build your own financial <span class="bg-clip-text text-transparent bg-gradient-to-r from-green to-lime">plan.</span>
      </h1>

      <p class="opacity-50 font-primary font-light text-lg max-w-md leading-relaxed tracking-wide">
        With our new program, we'll help you to create your financial plan to
        make your better life in the future.
      </p>

      <div class="flex gap-12 items-center font-primary font-medium text-lg pt-16 pb-20">
        <button
          class="rounded-full px-8 py-4 bg-gradient-to-r from-green to-lime hover:opacity-90 transition"
        >
          Get it now
        </button>
        <a href="/" class="underline">How it works?</a>
      </div>

      <div
        class="flex gap-20 items-center pt-6 font-secondary text-[42px] opacity-90"
      >
        <div class="flex-col">
          <h3>250+<span class="opacity-70 text-[32px]"> M</span></h3>
          <p class="text-sm pt-4 opacity-50 font-primary font-light">
            Program successful
          </p>
        </div>
        <div class="flex-col">
          <h3>2.3<span class="opacity-70 text-[32px]"> M</span></h3>
          <p class="text-sm pt-4 opacity-50 font-primary font-light">
            Satisfied User
          </p>
        </div>
      </div>
    </div>
    <div class="flex-col font-secondary text-light w-full md:w-2/5">
      <RatesCard />
    </div>
  
  </section>
</template>

<style scoped></style>