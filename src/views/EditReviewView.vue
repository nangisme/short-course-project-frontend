<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AsyncState from '@/components/AsyncState.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import PageHead from '@/components/PageHead.vue'
import SelectField from '@/components/SelectField.vue'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'
import { deleteReview, getReview, updateReview } from '@/services/reviewService'
import { changedFields } from '@/utils/format'
import { STARS } from '@/utils/options'

const { id } = useRoute().params
const router = useRouter()

const form = ref({})
let before = {}
const { result, loading, error, load } = useLoad(async () => {
  const answer = await getReview(id)
  before = { rating: answer.data.rating, comment: answer.data.comment ?? '' }
  form.value = { ...before }
  return answer
})
const review = computed(() => result.value?.data)
load()

const { busy, error: actionError, run } = useAction()
const backToRestaurant = () => router.push(`/restaurants/${review.value.restaurant._id}`)

async function save() {
  const changes = changedFields(before, form.value)
  const isChanged = Object.keys(changes).length > 0
  if (!isChanged || (await run(() => updateReview(id, changes)))) backToRestaurant()
}

async function remove() {
  if (!window.confirm('Delete this review?')) return
  if (await run(() => deleteReview(id))) backToRestaurant()
}
</script>

<template>
  <PageHead title="Edit review">
    <p v-if="review" class="mt-4 text-lg wrap-anywhere">
      <b>{{ review.restaurant.name }}</b
      >, written by {{ review.customerName }}
    </p>
  </PageHead>

  <AsyncState class="wrap pt-8" :loading="loading" :error="error" :has-data="Boolean(review)">
    <form class="card grid max-w-2xl gap-4" @submit.prevent="save">
      <SelectField v-model="form.rating" label="Rating" :options="STARS" required />
      <label class="field">
        Comment
        <textarea v-model="form.comment" class="input" rows="4" maxlength="500"></textarea>
      </label>
      <ErrorMessage class="my-0!" :message="actionError" />
      <div class="flex flex-wrap justify-between gap-2">
        <button class="btn btn-primary" :disabled="busy">Save review</button>
        <button type="button" class="btn btn-danger" :disabled="busy" @click="remove">
          Delete review
        </button>
      </div>
    </form>
  </AsyncState>
</template>
