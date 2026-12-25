<script setup>
import ErrorMessage from './ErrorMessage.vue'

// The four cases of a screen that loads data: error, loading, empty and data (the slot)
defineProps({
  loading: Boolean,
  error: { type: String, default: '' },
  hasData: Boolean,
  emptyText: { type: String, default: 'Nothing here yet.' },
})
</script>

<template>
  <div>
    <ErrorMessage v-if="error" :message="error" />
    <div v-else-if="loading && !hasData" role="status">
      <span class="sr-only">Loading…</span>
      <div class="skeleton grid gap-3 py-2" aria-hidden="true">
        <div v-for="row in 3" :key="row" class="h-24 border-2 border-ink/25 bg-white/60"></div>
      </div>
    </div>
    <p v-else-if="!hasData" class="border-2 border-dashed border-ink p-6 sm:p-8">
      {{ emptyText }}
    </p>
    <div v-else :class="{ 'opacity-60': loading }" :aria-busy="loading">
      <slot />
    </div>
  </div>
</template>
