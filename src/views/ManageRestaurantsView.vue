<script setup>
import { ref } from 'vue'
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
import {
  createRestaurant,
  deleteRestaurant,
  getRestaurant,
  getRestaurants,
  replaceRestaurant,
} from '@/services/restaurantService'
import { toLabel } from '@/utils/format'
import { CATEGORIES } from '@/utils/options'

const { items, pagination, loading, error, load, setFilter, setPage } = useList(
  ({ search, page }) => getRestaurants({ search, page }),
)

// One form for new and edit. editingId is null for a new restaurant.
const form = ref(null)
const editingId = ref(null)
const { busy: saving, error: saveError, run: runSave } = useAction()
const { busy, error: actionError, run } = useAction()

function openForm(id, { name = '', category = '', address = '', phone = '', isOpen = true } = {}) {
  saveError.value = ''
  editingId.value = id
  form.value = { name, category, address, phone, isOpen }
}

const edit = (id) =>
  run(async () => {
    const { data } = await getRestaurant(id)
    openForm(id, data)
  })

async function save() {
  // An empty phone is not sent
  const body = { ...form.value, phone: form.value.phone || undefined }
  const saved = await runSave(() =>
    editingId.value ? replaceRestaurant(editingId.value, body) : createRestaurant(body),
  )
  if (!saved) return
  form.value = null
  load()
}

async function remove(restaurant) {
  if (!window.confirm(`Delete ${restaurant.name}?`)) return
  if (!(await run(() => deleteRestaurant(restaurant._id)))) return
  if (editingId.value === restaurant._id) form.value = null
  load()
}
</script>

<template>
  <PageHead title="Manage restaurants">
    <template #side>
      <button type="button" class="btn btn-primary btn-lg" @click="openForm(null)">
        <AppIcon name="plus" /> New restaurant
      </button>
    </template>
  </PageHead>

  <div class="wrap pt-8">
    <FormPanel
      v-if="form"
      :key="editingId"
      :title="editingId ? 'Edit restaurant' : 'New restaurant'"
      :busy="saving"
      :error="saveError"
      @save="save"
      @cancel="form = null"
    >
      <label class="field">Name <input v-model.trim="form.name" class="input" required /></label>
      <SelectField v-model="form.category" label="Category" :options="CATEGORIES" required />
      <label class="field">Address <input v-model.trim="form.address" class="input" required /></label>
      <label class="field">Phone <input v-model.trim="form.phone" class="input" type="tel" /></label>
      <label class="check">
        <input v-model="form.isOpen" type="checkbox" /> Open
      </label>
    </FormPanel>

    <div class="filters">
      <SearchField
        class="col-span-2"
        label="Search"
        :value="$route.query.search"
        @search="setFilter({ search: $event })"
      />
    </div>

    <ErrorMessage :message="actionError" />

    <AsyncState
      :loading="loading"
      :error="error"
      :has-data="items.length > 0"
      empty-text="No restaurants found."
    >
      <ul class="board">
        <li v-for="restaurant in items" :key="restaurant._id" class="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
          <div class="min-w-40 flex-1 wrap-anywhere">
            <h2 class="text-lg leading-tight">{{ restaurant.name }}</h2>
            <p class="mt-1 text-muted">{{ toLabel(restaurant.category) }}</p>
          </div>
          <span class="tag" :class="restaurant.isOpen ? 'bg-leaf' : 'bg-ink text-white'">
            {{ restaurant.isOpen ? 'Open' : 'Closed' }}
          </span>
          <div class="flex gap-2">
            <RouterLink :to="`/staff/restaurants/${restaurant._id}/menu`" class="btn">Menu</RouterLink>
            <button type="button" class="btn" :disabled="busy" @click="edit(restaurant._id)">Edit</button>
            <button type="button" class="btn btn-danger" :disabled="busy" @click="remove(restaurant)">
              Delete
            </button>
          </div>
        </li>
      </ul>
    </AsyncState>
    <PageNav :pagination="pagination" @change="setPage" />
  </div>
</template>
