<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useCartStore } from '@/stores/cart'

const route = useRoute()
const cart = useCartStore()
const isStaff = computed(() => route.path.startsWith('/staff'))

const links = computed(() =>
  isStaff.value
    ? [
        { to: '/staff/orders', label: 'Order desk' },
        { to: '/staff/restaurants', label: 'Restaurants' },
        { to: '/staff/drivers', label: 'Drivers' },
      ]
    : [
        { to: '/', label: 'Restaurants', active: /^\/($|restaurants|reviews)/ },
        { to: '/cart', label: `Cart (${cart.count})` },
        { to: '/orders', label: 'My orders' },
      ],
)
const isActive = ({ to, active }) => (active ? active.test(route.path) : route.path.startsWith(to))
const linkClass = (link) => {
  if (isStaff.value) return isActive(link) ? 'bg-white text-ink' : 'hover:bg-white hover:text-ink'
  return isActive(link) ? 'bg-ink text-white' : 'hover:bg-ink hover:text-white'
}
</script>

<template>
  <header class="border-b-4 border-ink" :class="isStaff ? 'bg-ink text-white' : 'bg-chili'">
    <nav
      class="wrap flex flex-wrap items-center justify-between gap-x-6 md:flex-nowrap"
      aria-label="Main"
    >
      <RouterLink
        :to="isStaff ? '/staff/orders' : '/'"
        class="py-3 text-xl font-black tracking-tight font-stretch-expanded md:text-2xl"
      >
        {{ isStaff ? 'Staff' : 'BrutalEats' }}
      </RouterLink>
      <RouterLink
        :to="isStaff ? '/' : '/staff/orders'"
        class="inline-flex min-h-11 items-center text-sm font-bold underline decoration-2 underline-offset-4 hover:no-underline md:order-last"
      >
        {{ isStaff ? 'Customer pages' : 'Staff pages' }}
      </RouterLink>
      <!-- On small screens the links are a full row of their own -->
      <ul
        class="-mx-4 flex w-[calc(100%+2rem)] shrink-0 border-t-2 border-current sm:-mx-6 sm:w-[calc(100%+3rem)] md:mx-0 md:mr-auto md:w-auto md:border-t-0"
      >
        <li v-for="link in links" :key="link.to" class="flex-1 md:flex-none">
          <RouterLink
            :to="link.to"
            class="flex min-h-12 items-center justify-center px-2 text-center text-sm font-bold whitespace-nowrap md:min-h-16 md:px-5 md:text-base"
            :class="linkClass(link)"
          >
            {{ link.label }}
          </RouterLink>
        </li>
      </ul>
    </nav>
  </header>
  <main class="pb-28 lg:pb-20">
    <!-- The key makes a new screen when the id in the address changes -->
    <RouterView :key="route.path" />
  </main>
</template>
