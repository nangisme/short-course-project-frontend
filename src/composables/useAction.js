import { ref } from 'vue'

// Runs one save, change or delete at a time, so a double click sends one request.
// run() returns true when it worked. If not, error has the message of the API.
export function useAction() {
  const busy = ref(false)
  const error = ref('')

  async function run(action) {
    if (busy.value) return false
    busy.value = true
    error.value = ''
    try {
      await action()
      return true
    } catch (err) {
      error.value = err.message
      return false
    } finally {
      busy.value = false
    }
  }

  return { busy, error, run }
}
