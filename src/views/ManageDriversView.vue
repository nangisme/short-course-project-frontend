<script setup>
import { ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import AsyncState from '@/components/AsyncState.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import FormPanel from '@/components/FormPanel.vue'
import PageHead from '@/components/PageHead.vue'
import PageNav from '@/components/PageNav.vue'
import SelectField from '@/components/SelectField.vue'
import { useAction } from '@/composables/useAction'
import { useList } from '@/composables/useList'
import { createDriver, deleteDriver, getDrivers, updateDriver } from '@/services/driverService'
import { changedFields, toLabel } from '@/utils/format'
import { AVAILABILITY, VEHICLES } from '@/utils/options'

const { items, pagination, loading, error, load, setFilter, setPage } = useList(
  ({ vehicle, isAvailable, page }) => getDrivers({ vehicle, isAvailable, page }),
)

// One form for new and edit. editingId is null for a new driver.
const form = ref(null)
const editingId = ref(null)
let before = {}
const { busy: saving, error: saveError, run: runSave } = useAction()
const { busy, error: actionError, run } = useAction()

function openForm({ _id = null, name = '', phone = '', vehicle = '' } = {}) {
  saveError.value = ''
  editingId.value = _id
  before = { name, phone, vehicle }
  form.value = { ...before }
}

async function save() {
  const saved = await runSave(async () => {
    if (!editingId.value) return createDriver(form.value)
    const changes = changedFields(before, form.value)
    if (Object.keys(changes).length) await updateDriver(editingId.value, changes)
  })
  if (!saved) return
  form.value = null
  load()
}

async function toggleAvailable(driver) {
  if (busy.value) return
  await run(() => updateDriver(driver._id, { isAvailable: !driver.isAvailable }))
  load()
}

async function remove(driver) {
  if (!window.confirm(`Delete ${driver.name}?`)) return
  if (!(await run(() => deleteDriver(driver._id)))) return
  if (editingId.value === driver._id) form.value = null
  load()
}
</script>

<template>
  <PageHead title="Manage drivers">
    <template #side>
      <button type="button" class="btn btn-primary btn-lg" @click="openForm()">
        <AppIcon name="plus" /> New driver
      </button>
    </template>
  </PageHead>

  <div class="wrap pt-8">
    <FormPanel
      v-if="form"
      :key="editingId"
      :title="editingId ? 'Edit driver' : 'New driver'"
      :busy="saving"
      :error="saveError"
      @save="save"
      @cancel="form = null"
    >
      <label class="field">Name <input v-model.trim="form.name" class="input" required /></label>
      <label class="field">
        Phone <input v-model.trim="form.phone" class="input" type="tel" required />
      </label>
      <SelectField v-model="form.vehicle" label="Vehicle" :options="VEHICLES" required />
    </FormPanel>

    <div class="filters">
      <SelectField
        label="Vehicle type"
        placeholder="All"
        :options="VEHICLES"
        :model-value="$route.query.vehicle"
        @update:model-value="setFilter({ vehicle: $event })"
      />
      <SelectField
        label="Available"
        placeholder="All"
        :options="AVAILABILITY"
        :model-value="$route.query.isAvailable"
        @update:model-value="setFilter({ isAvailable: $event })"
      />
    </div>

    <ErrorMessage :message="actionError" />

    <AsyncState
      :loading="loading"
      :error="error"
      :has-data="items.length > 0"
      empty-text="No drivers found."
    >
      <ul class="board">
        <li v-for="driver in items" :key="driver._id" class="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
          <div class="min-w-40 flex-1 wrap-anywhere">
            <h2 class="text-lg leading-tight">{{ driver.name }}</h2>
            <p class="mt-1 text-muted">{{ toLabel(driver.vehicle) }}, {{ driver.phone }}</p>
          </div>
          <!-- prevent: the box changes only after the API says yes -->
          <label class="check">
            <input
              type="checkbox"
              :checked="driver.isAvailable"
              :disabled="busy"
              @click.prevent="toggleAvailable(driver)"
            />
            Available
          </label>
          <div class="flex gap-2">
            <button type="button" class="btn" :disabled="busy" @click="openForm(driver)">Edit</button>
            <button type="button" class="btn btn-danger" :disabled="busy" @click="remove(driver)">
              Delete
            </button>
          </div>
        </li>
      </ul>
    </AsyncState>
    <PageNav :pagination="pagination" @change="setPage" />
  </div>
</template>
