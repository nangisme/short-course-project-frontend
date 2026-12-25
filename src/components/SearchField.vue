<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'

// An input that waits until the user stops typing, then sends one "search" event
const props = defineProps({
  label: { type: String, required: true },
  value: { type: String, default: '' },
  type: { type: String, default: 'search' },
})
const emit = defineEmits(['search'])

const text = ref(props.value)
let timer = null

function onInput() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    timer = null
    const value = String(text.value).trim()
    if (value !== props.value) emit('search', value)
  }, 300)
}

// The address can change without typing, for example with the Back button
watch(
  () => props.value,
  (value) => {
    if (!timer && String(text.value).trim() !== value) text.value = value
  },
)

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <label class="field">
    {{ label }}
    <input v-model="text" :type="type" step="any" class="input" @input="onInput" />
  </label>
</template>
