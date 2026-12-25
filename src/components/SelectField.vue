<script setup>
defineProps({
  label: { type: String, required: true },
  options: { type: Array, required: true }, // [{ value, label }]
  placeholder: { type: String, default: 'Choose…' },
  required: Boolean,
})
const model = defineModel({ type: [String, Number], default: '' })
</script>

<template>
  <label class="field">
    {{ label }}
    <select v-model="model" class="input" :required="required">
      <option value="">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </label>
</template>
