<script setup>
import { computed, ref } from 'vue'
import AsyncState from '@/components/AsyncState.vue'
import ChipFilter from '@/components/ChipFilter.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import PageHead from '@/components/PageHead.vue'
import PageNav from '@/components/PageNav.vue'
import SelectField from '@/components/SelectField.vue'
import { useAction } from '@/composables/useAction'
import { useList } from '@/composables/useList'
import { useLoad } from '@/composables/useLoad'
import { getDrivers } from '@/services/driverService'
import { assignDriver, deleteOrder, getOrders, updateOrderStatus } from '@/services/orderService'
import { getRestaurants } from '@/services/restaurantService'
import { formatDate, formatMoney, toLabel } from '@/utils/format'
import { STATUSES } from '@/utils/options'
import { STATUS_TONES } from '@/utils/tones'

const { items, pagination, loading, error, load, setFilter, setPage } = useList(
  ({ status, restaurant, page }) => getOrders({ status, restaurant, page }),
)

const { result: restaurants, error: restaurantsError, load: loadRestaurants } = useLoad(() =>
  getRestaurants({ limit: 100, sort: 'name' }),
)
const restaurantOptions = computed(() =>
  (restaurants.value?.data ?? []).map(({ _id, name }) => ({ value: _id, label: name })),
)

const { result: drivers, error: driversError, load: loadDrivers } = useLoad(() =>
  getDrivers({ isAvailable: true, limit: 100 }),
)
const driverOptions = computed(() =>
  (drivers.value?.data ?? []).map(({ _id, name, vehicle }) => ({
    value: _id,
    label: `${name} (${vehicle})`,
  })),
)
// The chosen driver of each order: { orderId: driverId }
const chosenDrivers = ref({})

loadRestaurants()
loadDrivers()

const needsDriver = (order) => ['pending', 'preparing'].includes(order.status) && !order.driver
const canDelete = (order) => ['pending', 'cancelled'].includes(order.status)

const { busy, error: actionError, run } = useAction()

async function change(action) {
  if (busy.value) return
  await run(action)
  // Also after an error, because the screen may show old data
  chosenDrivers.value = {}
  load()
  loadDrivers()
}

const setStatus = (order, status) => change(() => updateOrderStatus(order._id, status))
const assign = (order) => change(() => assignDriver(order._id, chosenDrivers.value[order._id]))

function cancel(order) {
  if (window.confirm(`Cancel the order of ${order.customerName}?`)) setStatus(order, 'cancelled')
}

function remove(order) {
  if (window.confirm(`Delete the order of ${order.customerName}?`)) {
    change(() => deleteOrder(order._id))
  }
}
</script>

<template>
  <PageHead title="Order desk" />

  <div class="wrap pt-8">
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <ChipFilter
        label="Status"
        :options="STATUSES"
        :model-value="$route.query.status"
        @update:model-value="setFilter({ status: $event })"
      />
      <SelectField
        class="w-full sm:w-64"
        label="Restaurant"
        placeholder="All"
        :options="restaurantOptions"
        :model-value="$route.query.restaurant"
        @update:model-value="setFilter({ restaurant: $event })"
      />
    </div>

    <ErrorMessage :message="actionError || restaurantsError || driversError" />

    <AsyncState
      :loading="loading"
      :error="error"
      :has-data="items.length > 0"
      empty-text="No orders found."
    >
      <ul class="grid gap-4">
        <li
          v-for="order in items"
          :key="order._id"
          class="grid border-2 border-ink bg-white md:grid-cols-[9.5rem_1fr]"
        >
          <div
            class="flex items-center justify-between gap-2 border-ink p-4 max-md:border-b-2 md:flex-col md:items-start md:border-r-2"
            :class="STATUS_TONES[order.status]"
          >
            <span class="text-lg font-black">{{ toLabel(order.status) }}</span>
            <span class="text-lg font-black tabular-nums">{{ formatMoney(order.total) }}</span>
          </div>

          <div class="flex min-w-0 flex-wrap items-end justify-between gap-x-6 gap-y-4 p-4">
            <div class="min-w-48 flex-1 self-start wrap-anywhere">
              <h2 class="text-lg leading-tight">{{ order.customerName }}</h2>
              <p class="mt-1 text-sm text-muted">
                {{ order.restaurant?.name ?? 'Deleted restaurant' }},
                {{ formatDate(order.createdAt) }}
              </p>
              <ul class="mt-2">
                <li v-for="item in order.items" :key="item.menuItem">
                  <b class="tabular-nums">{{ item.quantity }}×</b> {{ item.name }}
                </li>
              </ul>
              <p v-if="order.driver" class="mt-2 font-bold">Driver: {{ order.driver.name }}</p>
            </div>

            <div v-if="order.status !== 'delivered'" class="flex flex-wrap items-end gap-2">
              <form
                v-if="needsDriver(order)"
                class="flex items-end gap-2"
                @submit.prevent="assign(order)"
              >
                <SelectField
                  v-model="chosenDrivers[order._id]"
                  class="w-44"
                  label="Driver"
                  :options="driverOptions"
                  required
                />
                <button class="btn" :disabled="busy || !chosenDrivers[order._id]">Assign</button>
              </form>
              <template v-if="order.status === 'pending'">
                <button
                  type="button"
                  class="btn btn-primary"
                  :disabled="busy"
                  @click="setStatus(order, 'preparing')"
                >
                  Prepare
                </button>
                <button type="button" class="btn" :disabled="busy" @click="cancel(order)">
                  Cancel
                </button>
              </template>
              <button
                v-if="order.status === 'preparing'"
                type="button"
                class="btn btn-primary"
                :disabled="busy"
                @click="setStatus(order, 'delivered')"
              >
                Delivered
              </button>
              <button
                v-if="canDelete(order)"
                type="button"
                class="btn btn-danger"
                :disabled="busy"
                @click="remove(order)"
              >
                Delete
              </button>
            </div>
          </div>
        </li>
      </ul>
    </AsyncState>
    <PageNav :pagination="pagination" @change="setPage" />
  </div>
</template>
