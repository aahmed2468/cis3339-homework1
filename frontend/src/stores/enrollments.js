import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/api'

export const useEnrollmentsStore = defineStore('enrollments', () => {
  const roster = ref([]) // students in the selected course
  const rosterCourseId = ref('')
  const loading = ref(false)

  async function enroll(studentId, courseId) {
    const data = await api('/enrollments', { method: 'POST', body: { studentId, courseId } })
    // Refresh the roster if we are looking at that course.
    if (rosterCourseId.value === courseId) await loadRoster(courseId)
    return data
  }

  async function loadRoster(courseId) {
    loading.value = true
    try {
      roster.value = await api(`/courses/${encodeURIComponent(courseId)}/students`)
      rosterCourseId.value = courseId
      return roster.value
    } finally {
      loading.value = false
    }
  }

  function clearRoster() {
    roster.value = []
    rosterCourseId.value = ''
  }

  return { roster, rosterCourseId, loading, enroll, loadRoster, clearRoster }
})
