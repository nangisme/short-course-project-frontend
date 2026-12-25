<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import AsyncState from '@/components/AsyncState.vue'
import ChipFilter from '@/components/ChipFilter.vue'
import PageHead from '@/components/PageHead.vue'
import PageNav from '@/components/PageNav.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useList } from '@/composables/useList'
import { getOrders } from '@/services/orderService'
import { useCartStore } from '@/stores/cart'
import { formatDate, formatMoney } from '@/utils/format'
import { STATUSES } from '@/utils/options'

const route = useRoute()
const cart = useCartStore()
const phone = ref(cart.customerPhone)

const { items, pagination, loading, error, load, setFilter, setPage } = useList(
  ({ status, page }) => {
    // Without a phone the API would send the orders of everybody
    if (!cart.customerPhone) return null
    return getOrders({ customerPhone: cart.customerPhone, status, page })
  },
)

function showOrders() {
  cart.customerPhone = phone.value
  if (route.query.page) setFilter({})
  else load()
}
</script>

<template>
  <PageHead title="My orders">
    <template #side>
      <form class="flex w-full items-end gap-2 sm:w-auto" @submit.prevent="showOrders">
        <label class="field flex-1 sm:w-64">
          Phone
          <input v-model.trim="phone" class="input" type="tel" autocomplete="tel" required />
        </label>
        <button class="btn btn-primary">Show orders</button>
      </form>
    </template>
  </PageHead>

  <div class="wrap pt-8">
    <ChipFilter
      v-if="cart.customerPhone"
      class="mb-6"
      label="Status"
      :options="STATUSES"
      :model-value="$route.query.status"
      @update:model-value="setFilter({ status: $event })"
    />

    <AsyncState
      :loading="loading"
      :error="error"
      :has-data="items.length > 0"
      :empty-text="
        cart.customerPhone
          ? `No orders found for ${cart.customerPhone}.`
          : 'Write your phone number to see your orders.'
      "
    >
      <ul class="board">
        <li
          v-for="order in items"
          :key="order._id"
          class="flex flex-wrap items-center gap-x-6 gap-y-3 p-4"
        >
          <div class="min-w-48 flex-1 wrap-anywhere">
            <h2 class="text-lg leading-tight">
              {{ order.restaurant?.name ?? 'Deleted restaurant' }}
            </h2>
            <p class="mt-1 text-muted">{{ formatDate(order.createdAt) }}</p>
          </div>
          <StatusBadge :status="order.status" />
          <span class="text-lg sm:min-w-18 sm:text-right font-black tabular-nums">
            {{ formatMoney(order.total) }}
          </span>
          <RouterLink
            :to="`/orders/${order._id}`"
            class="btn max-sm:ml-auto"
            :aria-label="`Track the order from ${order.restaurant?.name ?? 'a deleted restaurant'}`"
          >
            Track <AppIcon name="next" />
          </RouterLink>
        </li>
      </ul>
    </AsyncState>
    <PageNav :pagination="pagination" @change="setPage" />
  </div>
</template>
