import { ref } from 'vue'

// Loads data and keeps the loading and error state for the screen
export function useLoad(fetcher) {
  const result = ref(null)
  const loading = ref(true)
  const error = ref('')
  let lastCall = 0

  async function load() {
    // An old, slow answer must not replace a newer one
    const call = ++lastCall
    loading.value = true
    error.value = ''
    try {
      const answer = await fetcher()
      if (call === lastCall) result.value = answer
    } catch (err) {
      if (call === lastCall) error.value = err.message
    } finally {
      if (call === lastCall) loading.value = false
    }
  }

  return { result, loading, error, load }
}
