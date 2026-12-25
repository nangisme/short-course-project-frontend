<script setup>
// A filter where every choice is visible. The empty value means "All".
defineProps({
  label: { type: String, required: true },
  options: { type: Array, required: true }, // [{ value, label }]
})
const model = defineModel({ type: String, default: '' })
</script>

<template>
  <div role="group" :aria-label="label" class="flex flex-wrap gap-2">
    <button
      v-for="option in [{ value: '', label: 'All' }, ...options]"
      :key="option.value"
      type="button"
      class="btn"
      :class="{ 'bg-ink text-white': model === option.value }"
      :aria-pressed="model === option.value"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
