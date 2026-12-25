<script setup>
import { onMounted, ref } from 'vue'
import ErrorMessage from './ErrorMessage.vue'

// The box around a "new or edit" form, with the Save and Cancel buttons
defineProps({
  title: { type: String, required: true },
  busy: Boolean,
  error: { type: String, default: '' },
})
defineEmits(['save', 'cancel'])

const form = ref(null)
onMounted(() => form.value.querySelector('input, select, textarea')?.focus())
</script>

<template>
  <form ref="form" class="card mb-8" @submit.prevent="$emit('save')">
    <h2 class="mb-4 text-xl">{{ title }}</h2>
    <div class="grid gap-4 sm:grid-cols-2">
      <slot />
    </div>
    <ErrorMessage :message="error" />
    <div class="mt-5 flex gap-2">
      <button class="btn btn-primary" :disabled="busy">{{ busy ? 'Saving…' : 'Save' }}</button>
      <button type="button" class="btn" :disabled="busy" @click="$emit('cancel')">Cancel</button>
    </div>
  </form>
</template>
