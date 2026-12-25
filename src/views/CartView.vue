<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import PageHead from '@/components/PageHead.vue'
import { useAction } from '@/composables/useAction'
import { createOrder } from '@/services/orderService'
import { useCartStore } from '@/stores/cart'
import { formatMoney } from '@/utils/format'

const router = useRouter()
const cart = useCartStore()
const customerName = ref('')
const customerPhone = ref(cart.customerPhone)
const { busy, error, run } = useAction()

const placeOrder = () =>
  run(async () => {
    // Never send a price: the server reads it from the menu
    const { data: order } = await createOrder({
      customerName: customerName.value,
      customerPhone: customerPhone.value,
      restaurant: cart.restaurant._id,
      items: cart.items.map(({ menuItem, quantity }) => ({ menuItem, quantity })),
    })
    cart.customerPhone = order.customerPhone
    cart.clear()
    await router.push(`/orders/${order._id}`)
  })
</script>

<template>
  <PageHead title="Cart">
    <p v-if="cart.items.length" class="mt-4 text-lg wrap-anywhere">
      From
      <RouterLink
        :to="`/restaurants/${cart.restaurant._id}`"
        class="font-bold underline decoration-2 underline-offset-4 hover:no-underline"
        >{{ cart.restaurant.name }}</RouterLink
      >
    </p>
    <template v-else>
      <p class="mt-4 text-lg">Your cart is empty.</p>
      <RouterLink to="/" class="btn btn-primary btn-lg mt-6">Find a restaurant</RouterLink>
    </template>
  </PageHead>

  <div v-if="cart.items.length" class="wrap grid items-start gap-8 pt-8 lg:grid-cols-[1fr_24rem]">
    <ul class="board min-w-0">
      <li
        v-for="line in cart.items"
        :key="line.menuItem"
        class="flex flex-wrap items-center gap-x-5 gap-y-3 p-4"
      >
        <div class="min-w-40 flex-1 wrap-anywhere">
          <h2 class="text-lg leading-tight">{{ line.name }}</h2>
          <p class="mt-1 text-muted">{{ formatMoney(line.price) }} each</p>
        </div>
        <button
          type="button"
          class="btn btn-danger"
          :disabled="busy"
          :aria-label="`Remove ${line.name}`"
          @click="cart.remove(line)"
        >
          Remove
        </button>
        <div class="flex items-center">
          <button
            type="button"
            class="btn w-11 px-0"
            :disabled="busy || line.quantity === 1"
            :aria-label="`One less ${line.name}`"
            @click="cart.changeQuantity(line, -1)"
          >
            <AppIcon name="minus" />
          </button>
          <span class="w-11 text-center text-lg font-black tabular-nums" aria-live="polite">
            {{ line.quantity }}
          </span>
          <button
            type="button"
            class="btn w-11 px-0"
            :disabled="busy"
            :aria-label="`One more ${line.name}`"
            @click="cart.changeQuantity(line, 1)"
          >
            <AppIcon name="plus" />
          </button>
        </div>
        <span class="ml-auto min-w-18 text-right text-lg font-black tabular-nums">
          {{ formatMoney(line.price * line.quantity) }}
        </span>
      </li>
    </ul>

    <form class="card grid gap-4 lg:sticky lg:top-6" @submit.prevent="placeOrder">
      <h2 class="text-xl">Your details</h2>
      <label class="field">
        Your name
        <input v-model.trim="customerName" class="input" autocomplete="name" required />
      </label>
      <label class="field">
        Phone
        <input v-model.trim="customerPhone" class="input" type="tel" autocomplete="tel" required />
      </label>
      <p class="flex items-baseline justify-between border-t-2 border-ink pt-4 font-black">
        <span>Estimate</span>
        <span class="text-3xl tabular-nums">{{ formatMoney(cart.estimate) }}</span>
      </p>
      <ErrorMessage class="my-0!" :message="error" />
      <button class="btn btn-primary btn-lg" :disabled="busy">
        {{ busy ? 'Sending…' : 'Place order' }}
      </button>
    </form>
  </div>
</template>
