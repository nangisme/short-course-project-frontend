<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AsyncState from '@/components/AsyncState.vue'
import CategoryIcon from '@/components/CategoryIcon.vue'
import PageHead from '@/components/PageHead.vue'
import PageNav from '@/components/PageNav.vue'
import RatingTag from '@/components/RatingTag.vue'
import SearchField from '@/components/SearchField.vue'
import SelectField from '@/components/SelectField.vue'
import { useList } from '@/composables/useList'
import { getRestaurants } from '@/services/restaurantService'
import { toLabel } from '@/utils/format'
import { CATEGORIES } from '@/utils/options'
import { CATEGORY_TONES } from '@/utils/tones'

const SORTS = [
  { value: '-rating', label: 'Best rating' },
  { value: 'rating', label: 'Lowest rating' },
  { value: 'name', label: 'Name' },
]

const { items, pagination, loading, error, setFilter, setPage } = useList(
  ({ search, category, sort, page }) => getRestaurants({ search, category, sort, page }),
)

const route = useRoute()
const chosenCategory = computed(() =>
  CATEGORIES.find(({ value }) => value === route.query.category),
)
const listTitle = computed(
  () => chosenCategory.value?.label ?? (route.query.search ? 'Search results' : 'All restaurants'),
)
</script>

<template>
  <PageHead title="Pick a kitchen" tone="bg-chili">
    <template #side>
      <SearchField
        class="w-full md:w-96 [&_input]:min-h-14 [&_input]:text-lg"
        label="Search restaurants by name"
        :value="$route.query.search"
        @search="setFilter({ search: $event })"
      />
    </template>
  </PageHead>

  <!-- The categories. The chosen one gets the black label. -->
  <div class="border-b-4 border-ink bg-white">
    <div class="wrap max-sm:px-0">
      <div
        role="group"
        aria-label="Category"
        class="grid grid-cols-3 gap-0.5 bg-ink sm:grid-cols-6 sm:border-x-2"
      >
        <button
          v-for="category in [{ value: '', label: 'All' }, ...CATEGORIES]"
          :key="category.value"
          type="button"
          class="group flex cursor-pointer flex-col text-sm font-bold sm:text-base"
          :aria-pressed="($route.query.category ?? '') === category.value"
          @click="setFilter({ category: category.value })"
        >
          <span
            class="flex w-full justify-center py-3 sm:py-5"
            :class="CATEGORY_TONES[category.value] ?? 'bg-ground'"
          >
            <CategoryIcon :category="category.value" class="size-12 sm:size-16" />
          </span>
          <span
            class="w-full border-t-2 border-ink bg-white px-1 py-2.5 group-hover:underline group-aria-pressed:bg-ink group-aria-pressed:text-white"
          >
            {{ category.label }}
          </span>
        </button>
      </div>
    </div>
  </div>

  <div class="wrap pt-8">
    <div class="mb-5 flex flex-wrap items-end justify-between gap-4">
      <h2 class="section-title">
        {{ listTitle }}
        <span v-if="pagination" class="text-muted">({{ pagination.total }})</span>
      </h2>
      <SelectField
        class="w-44"
        label="Sort"
        placeholder="Newest"
        :options="SORTS"
        :model-value="$route.query.sort"
        @update:model-value="setFilter({ sort: $event })"
      />
    </div>

    <AsyncState
      :loading="loading"
      :error="error"
      :has-data="items.length > 0"
      empty-text="No restaurants found. Try another search."
    >
      <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="restaurant in items" :key="restaurant._id">
          <RouterLink
            :to="`/restaurants/${restaurant._id}`"
            class="group flex h-full flex-col border-2 border-ink bg-white hover:bg-ink hover:text-white"
          >
            <!-- An open kitchen has its colour, a closed one is grey -->
            <div
              class="flex items-end justify-between gap-3 border-b-2 border-ink p-4 text-ink"
              :class="restaurant.isOpen ? CATEGORY_TONES[restaurant.category] : 'bg-ground'"
            >
              <CategoryIcon
                :category="restaurant.category"
                class="size-20"
                :class="{ 'opacity-45': !restaurant.isOpen }"
              />
              <span class="tag" :class="restaurant.isOpen ? 'bg-white' : 'bg-ink text-white'">
                {{ restaurant.isOpen ? 'Open' : 'Closed' }}
              </span>
            </div>
            <div class="flex flex-1 flex-col p-4">
              <h3 class="text-xl leading-tight wrap-anywhere">{{ restaurant.name }}</h3>
              <p class="mt-1 wrap-anywhere">{{ restaurant.address }}</p>
              <p class="mt-auto flex flex-wrap justify-between gap-x-4 pt-4 text-sm">
                <span>{{ toLabel(restaurant.category) }}</span>
                <RatingTag :rating="restaurant.rating" />
              </p>
            </div>
          </RouterLink>
        </li>
      </ul>
    </AsyncState>
    <PageNav :pagination="pagination" @change="setPage" />
  </div>
</template>
