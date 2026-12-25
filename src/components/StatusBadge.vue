<script setup>
import { toLabel } from '@/utils/format'
import { STATUS_TONES } from '@/utils/tones'

defineProps({ status: { type: String, required: true } })
</script>

<template>
  <span class="tag" :class="STATUS_TONES[status]">{{ toLabel(status) }}</span>
</template>
