<script setup>
import { onMounted } from 'vue'
import { useCoursesStore } from '@/stores/courses'
import CourseForm from '@/components/CourseForm.vue'
import CourseTable from '@/components/CourseTable.vue'
import StatusMessage from '@/components/StatusMessage.vue'
import { useStatus } from '@/composables/useStatus'

const store = useCoursesStore()
const { status, success, error, clear } = useStatus()

onMounted(async () => {
  try {
    await store.fetchAll()
  } catch (e) {
    error(e.message)
  }
})

async function onDelete(course) {
  clear()
  if (!window.confirm(`Delete course ${course.courseId}? Its enrollments will also be removed.`)) {
    return
  }
  try {
    const data = await store.remove(course.courseId)
    success(data.message)
  } catch (e) {
    error(e.message)
  }
}
</script>

<template>
  <CourseForm />

  <section class="card">
    <h1>List of Classes</h1>
    <StatusMessage :type="status.type" :text="status.text" />
    <p v-if="store.loading && store.all.length === 0" class="hint">Loading courses…</p>
    <CourseTable v-else :courses="store.all" @delete="onDelete" />
  </section>
</template>
