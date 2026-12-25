<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import AsyncState from '@/components/AsyncState.vue'
import CartTicket from '@/components/CartTicket.vue'
import CategoryIcon from '@/components/CategoryIcon.vue'
import PageHead from '@/components/PageHead.vue'
import RatingTag from '@/components/RatingTag.vue'
import ReviewSection from '@/components/ReviewSection.vue'
import { useLoad } from '@/composables/useLoad'
import { getMenuItems } from '@/services/menuItemService'
import { getRestaurant } from '@/services/restaurantService'
import { useCartStore } from '@/stores/cart'
import { formatMoney } from '@/utils/format'
import { CATEGORY_TONES } from '@/utils/tones'

const { id } = useRoute().params
const cart = useCartStore()

const { result, loading, error, load } = useLoad(() => getRestaurant(id))
const restaurant = computed(() => result.value?.data)

const menu = useLoad(() => getMenuItems({ restaurant: id, limit: 100 }))
const menuItems = computed(() => menu.result.value?.data ?? [])
const { loading: menuLoading, error: menuError } = menu

load()
menu.load()

const quantityInCart = (item) =>
  cart.items.find((line) => line.menuItem === item._id)?.quantity ?? 0

function addToCart(item) {
  if (cart.isFromAnotherRestaurant(id)) {
    const question = `Your cart has food from ${cart.restaurant.name}. Empty the cart first?`
    if (!window.confirm(question)) return
    cart.clear()
  }
  cart.add(restaurant.value, item)
}
</script>

<template>
  <AsyncState
    :class="{ 'wrap pt-8': !restaurant }"
    :loading="loading"
    :error="error"
    :has-data="Boolean(restaurant)"
  >
    <PageHead
      :title="restaurant.name"
      :tone="restaurant.isOpen ? CATEGORY_TONES[restaurant.category] : 'bg-ground'"
    >
      <div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <span class="tag" :class="restaurant.isOpen ? 'bg-white' : 'bg-ink text-white'">
          {{ restaurant.isOpen ? 'Open' : 'Closed' }}
        </span>
        <RatingTag :rating="restaurant.rating" />
        <span class="wrap-anywhere">{{ restaurant.address }}</span>
      </div>
      <template #side>
        <CategoryIcon :category="restaurant.category" class="hidden size-36 shrink-0 md:block" />
      </template>
    </PageHead>

    <div class="wrap pt-8">
      <p v-if="!restaurant.isOpen" class="mb-8 bg-ink p-4 font-bold text-white">
        This restaurant is closed. You cannot order now.
      </p>

      <div class="grid items-start gap-10 lg:grid-cols-[1fr_22rem]">
        <section class="min-w-0">
          <h2 class="section-title mb-4">Menu</h2>
          <AsyncState
            :loading="menuLoading"
            :error="menuError"
            :has-data="menuItems.length > 0"
            empty-text="This restaurant has no menu yet."
          >
            <ul class="board">
              <li
                v-for="item in menuItems"
                :key="item._id"
                class="flex flex-wrap items-center gap-x-4 gap-y-3 p-4"
                :class="{ 'bg-ground text-muted': !item.isAvailable }"
              >
                <div class="min-w-40 flex-1 wrap-anywhere">
                  <h3 class="text-lg leading-tight">{{ item.name }}</h3>
                  <p v-if="item.description" class="mt-1 text-muted">{{ item.description }}</p>
                  <p v-if="quantityInCart(item)" class="mt-1 text-sm font-bold">
                    {{ quantityInCart(item) }} in cart
                  </p>
                </div>
                <div class="ml-auto flex items-center gap-4">
                  <span class="text-lg font-black tabular-nums">{{ formatMoney(item.price) }}</span>
                  <span v-if="!item.isAvailable" class="text-sm font-bold">Not available</span>
                  <button
                    v-else-if="restaurant.isOpen"
                    type="button"
                    class="btn btn-primary"
                    :aria-label="`Add ${item.name}`"
                    @click="addToCart(item)"
                  >
                    <AppIcon name="plus" /> Add
                  </button>
                </div>
              </li>
            </ul>
          </AsyncState>
        </section>
        <CartTicket />
      </div>

      <ReviewSection class="mt-14" :restaurant-id="id" @created="load" />
    </div>
  </AsyncState>
</template>
