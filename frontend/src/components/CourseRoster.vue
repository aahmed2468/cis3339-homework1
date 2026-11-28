<script setup>
import { ref, computed } from 'vue'
import { useCoursesStore } from '@/stores/courses'
import { useEnrollmentsStore } from '@/stores/enrollments'
import StudentTable from './StudentTable.vue'
import StatusMessage from './StatusMessage.vue'
import { useStatus } from '@/composables/useStatus'

const courses = useCoursesStore()
const enrollments = useEnrollmentsStore()
const { status, error, clear } = useStatus()
const courseId = ref('')

const selectedCourse = computed(() =>
  courses.all.find((c) => c.courseId === enrollments.rosterCourseId),
)

async function onList() {
  clear()
  if (!courseId.value) {
    error('Please select a course.')
    return
  }
  try {
    await enrollments.loadRoster(courseId.value)
  } catch (e) {
    error(e.message)
  }
}
</script>

<template>
  <section class="card">
    <h1>Students in Course</h1>
    <form class="inline-form" @submit.prevent="onList">
      <label for="rosterCourse">Select Course:</label>
      <select id="rosterCourse" v-model="courseId">
        <option value="">-- Select Course --</option>
        <option v-for="c in courses.all" :key="c.courseId" :value="c.courseId">
          {{ c.name }} ({{ c.courseId }})
        </option>
      </select>
      <button type="submit" :disabled="enrollments.loading">
        {{ enrollments.loading ? 'Loading…' : 'List Students' }}
      </button>
    </form>
    <StatusMessage :type="status.type" :text="status.text" />

    <template v-if="enrollments.rosterCourseId">
      <h2 v-if="selectedCourse">{{ selectedCourse.name }} ({{ selectedCourse.courseId }})</h2>
      <StudentTable
        :students="enrollments.roster"
        empty-text="No students are enrolled in this course yet."
      />
    </template>
  </section>
</template>
