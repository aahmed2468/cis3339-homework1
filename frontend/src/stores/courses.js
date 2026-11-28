import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/api'

export const useCoursesStore = defineStore('courses', () => {
  const all = ref([])
  const loading = ref(false)

  async function fetchAll() {
    loading.value = true
    try {
      all.value = await api('/courses')
    } finally {
      loading.value = false
    }
  }

  async function add(course) {
    const data = await api('/courses', { method: 'POST', body: course })
    all.value.push(data.course)
    all.value.sort((a, b) => a.courseId.localeCompare(b.courseId))
    return data
  }

  async function remove(courseId) {
    const data = await api(`/courses/${encodeURIComponent(courseId)}`, { method: 'DELETE' })
    all.value = all.value.filter((c) => c.courseId !== courseId)
    return data
  }

  return { all, loading, fetchAll, add, remove }
})
