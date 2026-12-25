<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import AsyncState from '@/components/AsyncState.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import FormPanel from '@/components/FormPanel.vue'
import PageHead from '@/components/PageHead.vue'
import PageNav from '@/components/PageNav.vue'
import SearchField from '@/components/SearchField.vue'
import SelectField from '@/components/SelectField.vue'
import { useAction } from '@/composables/useAction'
import { useList } from '@/composables/useList'
import { useLoad } from '@/composables/useLoad'
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItem,
  getMenuItems,
  updateMenuItem,
} from '@/services/menuItemService'
import { getRestaurant } from '@/services/restaurantService'
import { changedFields, formatMoney } from '@/utils/format'
import { AVAILABILITY } from '@/utils/options'

const SORTS = [
  { value: 'price', label: 'Lowest price' },
  { value: '-price', label: 'Highest price' },
]

const restaurantId = useRoute().params.id

const {
  result: restaurantResult,
  loading: restaurantLoading,
  error: restaurantError,
  load: loadRestaurant,
} = useLoad(() => getRestaurant(restaurantId))
const restaurant = computed(() => restaurantResult.value?.data)
loadRestaurant()

const { items, pagination, loading, error, load, setFilter, setPage } = useList(
  ({ minPrice, maxPrice, isAvailable, sort, page }) =>
    getMenuItems({ restaurant: restaurantId, minPrice, maxPrice, isAvailable, sort, page }),
)

// One form for new and edit. editingId is null for a new item.
const form = ref(null)
const editingId = ref(null)
let before = {}
const { busy: saving, error: saveError, run: runSave } = useAction()
const { busy, error: actionError, run } = useAction()

function openForm(id, { name = '', description = '', price = '' } = {}) {
  saveError.value = ''
  editingId.value = id
  before = { name, description, price }
  form.value = { ...before }
}

const edit = (id) =>
  run(async () => {
    const { data } = await getMenuItem(id)
    openForm(id, data)
  })

async function save() {
  const saved = await runSave(async () => {
    if (!editingId.value) return createMenuItem({ ...form.value, restaurant: restaurantId })
    // Send only the fields that changed
    const changes = changedFields(before, form.value)
    if (Object.keys(changes).length) await updateMenuItem(editingId.value, changes)
  })
  if (!saved) return
  form.value = null
  load()
}

async function toggleAvailable(item) {
  if (busy.value) return
  await run(() => updateMenuItem(item._id, { isAvailable: !item.isAvailable }))
  load()
}

async function remove(item) {
  if (!window.confirm(`Delete ${item.name}?`)) return
  if (!(await run(() => deleteMenuItem(item._id)))) return
  if (editingId.value === item._id) form.value = null
  load()
}
</script>

<template>
  <PageHead title="Menu">
    <template #before>
      <RouterLink
        to="/staff/restaurants"
        class="mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold underline decoration-2 underline-offset-4 hover:no-underline"
      >
        <AppIcon name="back" /> Restaurants
      </RouterLink>
    </template>
    <p v-if="restaurant" class="mt-4 text-lg font-bold wrap-anywhere">{{ restaurant.name }}</p>
    <template v-if="restaurant" #side>
      <button type="button" class="btn btn-primary btn-lg" @click="openForm(null)">
        <AppIcon name="plus" /> New item
      </button>
    </template>
  </PageHead>

  <AsyncState
    class="wrap pt-8"
    :loading="restaurantLoading"
    :error="restaurantError"
    :has-data="Boolean(restaurant)"
  >
    <FormPanel
      v-if="form"
      :key="editingId"
      :title="editingId ? 'Edit item' : 'New item'"
      :busy="saving"
      :error="saveError"
      @save="save"
      @cancel="form = null"
    >
      <label class="field">Name <input v-model.trim="form.name" class="input" required /></label>
      <label class="field">
        Price ($)
        <input v-model.number="form.price" class="input" type="number" step="any" required />
      </label>
      <label class="field sm:col-span-2">
        Description <input v-model.trim="form.description" class="input" />
      </label>
    </FormPanel>

    <div class="filters">
      <SearchField
        label="Min $"
        type="number"
        :value="$route.query.minPrice"
        @search="setFilter({ minPrice: $event })"
      />
      <SearchField
        label="Max $"
        type="number"
        :value="$route.query.maxPrice"
        @search="setFilter({ maxPrice: $event })"
      />
      <SelectField
        label="Available"
        placeholder="All"
        :options="AVAILABILITY"
        :model-value="$route.query.isAvailable"
        @update:model-value="setFilter({ isAvailable: $event })"
      />
      <SelectField
        label="Sort"
        placeholder="Newest"
        :options="SORTS"
        :model-value="$route.query.sort"
        @update:model-value="setFilter({ sort: $event })"
      />
    </div>

    <ErrorMessage :message="actionError" />

    <AsyncState
      :loading="loading"
      :error="error"
      :has-data="items.length > 0"
      empty-text="No menu items found."
    >
      <ul class="board">
        <li v-for="item in items" :key="item._id" class="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
          <div class="min-w-40 flex-1 wrap-anywhere">
            <h2 class="text-lg leading-tight">{{ item.name }}</h2>
            <p class="mt-1 font-bold tabular-nums">{{ formatMoney(item.price) }}</p>
          </div>
          <!-- prevent: the box changes only after the API says yes -->
          <label class="check">
            <input
              type="checkbox"
              :checked="item.isAvailable"
              :disabled="busy"
              @click.prevent="toggleAvailable(item)"
            />
            Available
          </label>
          <div class="flex gap-2">
            <button type="button" class="btn" :disabled="busy" @click="edit(item._id)">Edit</button>
            <button type="button" class="btn btn-danger" :disabled="busy" @click="remove(item)">
              Delete
            </button>
          </div>
        </li>
      </ul>
    </AsyncState>
    <PageNav :pagination="pagination" @change="setPage" />
  </AsyncState>
</template>
