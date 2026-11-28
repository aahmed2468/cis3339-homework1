<script setup>
import { onMounted, ref } from 'vue'
import { useStudentsStore } from '@/stores/students'
import { useCoursesStore } from '@/stores/courses'
import { useEnrollmentsStore } from '@/stores/enrollments'
import EnrollForm from '@/components/EnrollForm.vue'
import CourseRoster from '@/components/CourseRoster.vue'
import StatusMessage from '@/components/StatusMessage.vue'

const students = useStudentsStore()
const courses = useCoursesStore()
const enrollments = useEnrollmentsStore()
const loading = ref(true)
const loadError = ref('')

// Fill both dropdowns with real data from the backend.
onMounted(async () => {
  enrollments.clearRoster() // never show an old, stale roster
  try {
    await Promise.all([students.fetchAll(), courses.fetchAll()])
  } catch (e) {
    loadError.value = e.message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <p v-if="loading" class="hint">Loading students and courses…</p>
  <StatusMessage type="error" :text="loadError" />
  <div class="grid">
    <EnrollForm />
    <CourseRoster />
  </div>
</template>
