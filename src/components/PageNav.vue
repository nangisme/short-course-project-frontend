<script setup>
import AppIcon from './AppIcon.vue'

defineProps({ pagination: { type: Object, default: null } })
defineEmits(['change'])
</script>

<template>
  <nav v-if="pagination?.total" class="mt-8 flex flex-wrap items-center justify-between gap-3" aria-label="Pages">
    <button
      type="button"
      class="btn"
      :disabled="!pagination.hasPrevPage"
      @click="$emit('change', pagination.page - 1)"
    >
      <AppIcon name="back" /> Previous
    </button>
    <span class="text-sm font-bold tabular-nums">Page {{ pagination.page }} of {{ pagination.totalPages }}</span>
    <button
      type="button"
      class="btn"
      :disabled="!pagination.hasNextPage"
      @click="$emit('change', pagination.page + 1)"
    >
      Next <AppIcon name="next" />
    </button>
  </nav>
</template>
