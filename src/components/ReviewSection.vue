<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import AsyncState from './AsyncState.vue'
import ErrorMessage from './ErrorMessage.vue'
import PageNav from './PageNav.vue'
import SelectField from './SelectField.vue'
import { useAction } from '@/composables/useAction'
import { useList } from '@/composables/useList'
import { createReview, getReviews } from '@/services/reviewService'
import { STARS } from '@/utils/options'

const props = defineProps({ restaurantId: { type: String, required: true } })
const emit = defineEmits(['created'])

const SORTS = [
  { value: '-rating', label: 'Most stars' },
  { value: 'rating', label: 'Fewest stars' },
]
const emptyForm = () => ({ customerName: '', rating: '', comment: '' })

const { items, pagination, loading, error, load, setFilter, setPage } = useList(
  ({ rating, sort, page }) => getReviews(props.restaurantId, { rating, sort, page }),
)

const form = ref(emptyForm())
const { busy, error: sendError, run } = useAction()

async function send() {
  const sent = await run(() => createReview(props.restaurantId, form.value))
  if (!sent) return
  form.value = emptyForm()
  load()
  // The server changed the rating of the restaurant
  emit('created')
}
</script>

<template>
  <section class="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[1fr_22rem]">
    <div class="min-w-0">
      <h2 class="section-title mb-4">Reviews</h2>
      <div class="filters">
        <SelectField
          label="Stars"
          placeholder="All"
          :options="STARS"
          :model-value="$route.query.rating"
          @update:model-value="setFilter({ rating: $event })"
        />
        <SelectField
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
        empty-text="No reviews found."
      >
        <ul class="board">
          <li v-for="review in items" :key="review._id" class="flex items-center gap-4 p-4">
            <p class="flex w-12 shrink-0 items-center gap-1 self-start text-2xl font-black">
              <span class="sr-only">Stars:</span>{{ review.rating }}<AppIcon name="star" class="size-5" />
            </p>
            <div class="min-w-0 flex-1 wrap-anywhere">
              <p class="font-bold">{{ review.customerName }}</p>
              <p v-if="review.comment" class="mt-0.5">{{ review.comment }}</p>
            </div>
            <RouterLink
              :to="`/reviews/${review._id}/edit`"
              class="btn"
              :aria-label="`Edit the review of ${review.customerName}`"
            >
              Edit
            </RouterLink>
          </li>
        </ul>
      </AsyncState>
      <PageNav :pagination="pagination" @change="setPage" />
    </div>

    <form class="card grid gap-4" @submit.prevent="send">
      <h3 class="text-xl">Write a review</h3>
      <label class="field">
        Your name
        <input v-model="form.customerName" class="input" required />
      </label>
      <SelectField v-model="form.rating" label="Rating" :options="STARS" required />
      <label class="field">
        Comment
        <textarea v-model="form.comment" class="input" rows="3" maxlength="500"></textarea>
      </label>
      <div>
        <ErrorMessage :message="sendError" />
        <button class="btn btn-primary w-full" :disabled="busy">{{ busy ? 'Sending…' : 'Send review' }}</button>
      </div>
    </form>
  </section>
</template>
