<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import AsyncState from '@/components/AsyncState.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import PageHead from '@/components/PageHead.vue'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'
import { getOrder, updateOrderStatus } from '@/services/orderService'
import { formatDate, formatMoney, toLabel } from '@/utils/format'
import { STATUS_TONES } from '@/utils/tones'

const STEPS = ['pending', 'preparing', 'delivered']

const { id } = useRoute().params
const { result, loading, error, load } = useLoad(() => getOrder(id))
const order = computed(() => result.value?.data)
const currentStep = computed(() => STEPS.indexOf(order.value.status))
// Done steps are black, the current one has the colour of its status
const stepClass = (index) => {
  if (index < currentStep.value) return 'bg-ink text-white'
  return index === currentStep.value ? STATUS_TONES[STEPS[index]] : 'bg-white text-muted'
}
load()

const { busy, error: cancelError, run } = useAction()

async function cancelOrder() {
  if (!window.confirm('Cancel this order?')) return
  await run(() => updateOrderStatus(id, 'cancelled'))
  // Load again also after an error: the restaurant may have started to cook
  load()
}
</script>

<template>
  <PageHead title="Order tracking">
    <p v-if="order" class="mt-4 text-lg wrap-anywhere">
      <b>{{ order.restaurant?.name ?? 'Deleted restaurant' }}</b
      >, {{ formatDate(order.createdAt) }}
    </p>
  </PageHead>

  <AsyncState class="wrap pt-8" :loading="loading" :error="error" :has-data="Boolean(order)">
    <p v-if="order.status === 'cancelled'" class="bg-ink p-5 text-xl font-black text-white">
      This order is cancelled.
    </p>
    <ol v-else class="grid border-2 border-ink sm:grid-cols-3">
      <li
        v-for="(step, index) in STEPS"
        :key="step"
        class="flex items-center gap-3 border-ink p-4 text-lg font-black not-first:border-t-2 sm:p-6 sm:text-2xl sm:not-first:border-t-0 sm:not-first:border-l-2"
        :class="stepClass(index)"
        :aria-current="index === currentStep ? 'step' : undefined"
      >
        <span class="inline-flex w-6 justify-center">
          <AppIcon v-if="index < currentStep" name="check" />
          <template v-else>{{ index + 1 }}</template>
        </span>
        {{ toLabel(step) }}
        <span v-if="index < currentStep" class="sr-only">(done)</span>
      </li>
    </ol>

    <div class="mt-8 grid items-start gap-8 md:grid-cols-[1fr_18rem]">
      <div class="receipt">
        <h2 class="text-xl">Receipt</h2>
        <ul class="my-4 border-y-2 border-dashed border-ink py-3">
          <li v-for="item in order.items" :key="item.menuItem" class="flex gap-3 py-1.5">
            <span class="font-bold tabular-nums">{{ item.quantity }}×</span>
            <span class="min-w-0 flex-1 wrap-anywhere">
              {{ item.name }}
              <span class="block text-sm text-muted">{{ formatMoney(item.price) }} each</span>
            </span>
            <span class="tabular-nums">{{ formatMoney(item.price * item.quantity) }}</span>
          </li>
        </ul>
        <p class="flex items-baseline justify-between font-black">
          <span>Total</span>
          <span class="text-3xl tabular-nums">{{ formatMoney(order.total) }}</span>
        </p>
      </div>

      <div class="grid gap-3">
        <div v-if="order.driver" class="card bg-ice">
          <h2 class="text-lg">Your driver</h2>
          <p class="mt-1 wrap-anywhere">{{ order.driver.name }}</p>
          <a
            :href="`tel:${order.driver.phone}`"
            class="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4 hover:no-underline"
          >
            {{ order.driver.phone }}
          </a>
        </div>
        <ErrorMessage class="my-0!" :message="cancelError" />
        <button type="button" class="btn" :disabled="loading" @click="load">Refresh status</button>
        <button
          v-if="order.status === 'pending'"
          type="button"
          class="btn btn-danger"
          :disabled="busy"
          @click="cancelOrder"
        >
          Cancel order
        </button>
      </div>
    </div>
  </AsyncState>
</template>
