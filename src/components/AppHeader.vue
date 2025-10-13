<script setup lang="ts">

interface NavItem {
  name: string;
  link: string;
}

const navItems: NavItem[] = [
    { name: 'Service', link: '/' },
    { name: 'Features', link: '/' },
    { name: 'Resources', link: '/' },
    { name: 'Contact', link: '/' },
];
</script>

<template>
  <header class="text-light bg-dark font-primary py-6 flex items-center border-b border-light border-opacity-25 w-full flex-wrap">
    <a href="/"><img src="/img/logo.svg" alt="Logo" class="lg:h-6 h-5 lg:mr-16" /></a>

    <nav class="order-3 lg:order-2 mt-6 lg:mt-0 w-full lg:w-auto">
      <ul class="w-full flex text-md font-light justify-between lg:justify-start lg:gap-14 opacity-90">
        <li v-for="(item, index) in navItems" :key="index">
          <a class="hover:underline" :href="item.link">{{ item.name }}</a>
        </li>
      </ul>
    </nav>

    <div class="ml-auto flex items-center gap-5 lg:gap-10 order-2 lg:order-3">
      <button class="hover:underline opacity-90 font-light">Login</button>
      <button class="border border-light border-opacity-50 rounded-full px-8 py-4 font-semibold hover:bg-light hover:bg-opacity-10 transition-colors">Signup
      </button>
    </div>
  </header>
</template>

<style scoped></style>
