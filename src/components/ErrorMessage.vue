<script setup>
defineProps({ message: { type: String, default: '' } })
</script>

<template>
  <p v-if="message" role="alert" class="my-4 border-2 border-danger bg-white p-4 font-bold text-danger">
    {{ message }}
  </p>
</template>
