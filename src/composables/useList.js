import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoad } from './useLoad'

// A list with pages. The filters and the page number live in the page address
// (for example ?category=khmer&page=2), so a refresh keeps them.
export function useList(fetcher) {
  const route = useRoute()
  const router = useRouter()
  const path = route.path
  const { result, loading, error, load } = useLoad(() => fetcher(route.query))

  const items = computed(() => result.value?.data ?? [])
  const pagination = computed(() => result.value?.pagination)

  const withQuery = (changes) => {
    const entries = Object.entries({ ...route.query, ...changes })
    return { query: Object.fromEntries(entries.filter(([, value]) => value)) }
  }
  // A new filter starts again on page 1
  const setFilter = (changes) => router.replace(withQuery({ ...changes, page: undefined }))
  const setPage = (page) => router.push(withQuery({ page: page > 1 ? page : undefined }))

  watch(
    () => route.query,
    () => {
      // Do not load again when the user leaves this screen
      if (route.path === path) load()
    },
    { immediate: true },
  )

  // After the last item of the last page is deleted, go to the page before
  watch(pagination, (value) => {
    if (value && value.page > Math.max(value.totalPages, 1)) {
      router.replace(withQuery({ page: value.totalPages > 1 ? value.totalPages : undefined }))
    }
  })

  return { items, pagination, loading, error, load, setFilter, setPage }
}
