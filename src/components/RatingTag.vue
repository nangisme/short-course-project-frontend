<script setup>
import AppIcon from './AppIcon.vue'

// The API sends 0 when a restaurant has no reviews
defineProps({ rating: { type: Number, default: 0 } })
</script>

<template>
  <span class="inline-flex items-center gap-1 font-bold">
    <template v-if="rating">
      <AppIcon name="star" />
      <span class="sr-only">Rating:</span>{{ rating }}
    </template>
    <template v-else>No reviews yet</template>
  </span>
</template>
