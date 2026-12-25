<script setup>
import PageHead from '@/components/PageHead.vue'
</script>

<template>
  <PageHead title="Page not found" tone="bg-turmeric">
    <p class="mt-4 text-lg">This address does not exist.</p>
    <RouterLink to="/" class="btn btn-lg mt-6">Go to the restaurants</RouterLink>
  </PageHead>
</template>
