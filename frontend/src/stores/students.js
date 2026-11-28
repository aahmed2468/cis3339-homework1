import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/api'

export const useStudentsStore = defineStore('students', () => {
  const all = ref([]) // every student (used by the enrollment dropdown)
  const results = ref([]) // last search results
  const loading = ref(false)

  async function fetchAll() {
    loading.value = true
    try {
      all.value = await api('/students')
    } finally {
      loading.value = false
    }
  }

  async function search(name) {
    loading.value = true
    try {
      results.value = await api(`/students?name=${encodeURIComponent(name)}`)
      return results.value
    } finally {
      loading.value = false
    }
  }

  async function add(student) {
    const data = await api('/students', { method: 'POST', body: student })
    all.value.push(data.student)
    all.value.sort((a, b) => a.name.localeCompare(b.name))
    return data
  }

  async function remove(studentId) {
    const data = await api(`/students/${encodeURIComponent(studentId)}`, { method: 'DELETE' })
    all.value = all.value.filter((s) => s.studentId !== studentId)
    results.value = results.value.filter((s) => s.studentId !== studentId)
    return data
  }

  return { all, results, loading, fetchAll, search, add, remove }
})
