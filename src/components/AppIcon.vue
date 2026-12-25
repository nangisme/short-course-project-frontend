<script setup>
defineProps({ name: { type: String, required: true } })

const PATHS = {
  plus: 'M12 4v16M4 12h16',
  minus: 'M4 12h16',
  check: 'M4 13l5 5L20 6',
  next: 'M4 12h15M13 5l7 7-7 7',
  back: 'M20 12H5M11 5l-7 7 7 7',
}
</script>

<template>
  <svg viewBox="0 0 24 24" class="size-[1.1em] shrink-0" aria-hidden="true">
    <path
      v-if="name === 'star'"
      fill="currentColor"
      d="M12 1.500l3.200 7 7.600.8-5.700 5.100 1.600 7.500L12 18.100l-6.700 3.800 1.600-7.500L1.200 9.300l7.600-.8z"
    />
    <path v-else :d="PATHS[name]" fill="none" stroke="currentColor" stroke-width="3.500" />
  </svg>
</template>
