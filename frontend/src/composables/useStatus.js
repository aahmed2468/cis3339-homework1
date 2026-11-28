import { ref } from 'vue'

// Reusable success / error message state for a form or view.
export function useStatus() {
  const status = ref({ type: '', text: '' })

  const success = (text) => (status.value = { type: 'success', text })
  const error = (text) => (status.value = { type: 'error', text })
  const clear = () => (status.value = { type: '', text: '' })

  return { status, success, error, clear }
}
