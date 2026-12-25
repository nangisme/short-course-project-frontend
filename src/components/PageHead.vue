<script setup>
// The coloured block with the title at the top of each screen
defineProps({
  title: { type: String, required: true },
  tone: { type: String, default: 'bg-white' },
})
</script>

<template>
  <header class="border-b-4 border-ink" :class="tone">
    <div class="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-6 py-8 sm:py-12 md:flex-nowrap">
      <div class="max-w-full min-w-0">
        <slot name="before" />
        <h1 class="page-title">{{ title }}</h1>
        <slot />
      </div>
      <slot name="side" />
    </div>
  </header>
</template>
