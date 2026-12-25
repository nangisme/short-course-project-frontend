<script setup>
import AppIcon from './AppIcon.vue'
import { useCartStore } from '@/stores/cart'
import { formatMoney } from '@/utils/format'

const cart = useCartStore()
</script>

<template>
  <!-- Large screens: the ticket next to the menu -->
  <aside class="hidden lg:sticky lg:top-6 lg:block" aria-label="Your cart">
    <div class="receipt">
      <h2 class="text-xl">Your cart</h2>
      <p v-if="!cart.items.length" class="mt-2 text-muted">Add a dish and it shows up here.</p>
      <template v-else>
        <p class="mt-1 text-sm text-muted wrap-anywhere">{{ cart.restaurant.name }}</p>
        <ul class="my-4 max-h-[45vh] overflow-y-auto border-y-2 border-dashed border-ink py-2">
          <li v-for="line in cart.items" :key="line.menuItem" class="flex gap-3 py-1.5">
            <span class="font-bold tabular-nums">{{ line.quantity }}×</span>
            <span class="min-w-0 flex-1 wrap-anywhere">{{ line.name }}</span>
            <span class="tabular-nums">{{ formatMoney(line.price * line.quantity) }}</span>
          </li>
        </ul>
        <p class="flex justify-between text-lg font-black">
          <span>Estimate</span>
          <span class="tabular-nums">{{ formatMoney(cart.estimate) }}</span>
        </p>
        <RouterLink to="/cart" class="btn btn-primary btn-lg mt-4 w-full">
          Go to cart <AppIcon name="next" />
        </RouterLink>
      </template>
    </div>
  </aside>

  <!-- Small screens: a bar at the bottom -->
  <RouterLink
    v-if="cart.items.length"
    to="/cart"
    class="fixed inset-x-0 bottom-0 z-20 flex min-h-16 items-center justify-between gap-3 border-t-4 border-ink bg-chili px-4 pb-[env(safe-area-inset-bottom)] font-black lg:hidden"
  >
    <span class="inline-flex items-center gap-2">Go to cart ({{ cart.count }}) <AppIcon name="next" /></span>
    <span class="tabular-nums">{{ formatMoney(cart.estimate) }}</span>
  </RouterLink>
</template>
