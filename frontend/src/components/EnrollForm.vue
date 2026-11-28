<script setup>
import { ref, computed } from 'vue'
import { useStudentsStore } from '@/stores/students'
import { useCoursesStore } from '@/stores/courses'
import { useEnrollmentsStore } from '@/stores/enrollments'
import StatusMessage from './StatusMessage.vue'
import { useStatus } from '@/composables/useStatus'

const students = useStudentsStore()
const courses = useCoursesStore()
const enrollments = useEnrollmentsStore()
const { status, success, error, clear } = useStatus()

const studentId = ref('')
const courseId = ref('')
const saving = ref(false)

const canEnroll = computed(() => studentId.value && courseId.value && !saving.value)

async function onSubmit() {
  clear()
  if (!studentId.value || !courseId.value) {
    error('Please select both a student and a course.')
    return
  }
  saving.value = true
  try {
    const data = await enrollments.enroll(studentId.value, courseId.value)
    success(data.message)
  } catch (e) {
    error(e.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="card">
    <h1>Enroll Student in Course</h1>
    <form class="stacked-form" @submit.prevent="onSubmit">
      <label for="enrollStudent">Select Student:</label>
      <select id="enrollStudent" v-model="studentId">
        <option value="">-- Select Student --</option>
        <option v-for="s in students.all" :key="s.studentId" :value="s.studentId">
          {{ s.name }} ({{ s.studentId }})
        </option>
      </select>

      <label for="enrollCourse">Select Course:</label>
      <select id="enrollCourse" v-model="courseId">
        <option value="">-- Select Course --</option>
        <option v-for="c in courses.all" :key="c.courseId" :value="c.courseId">
          {{ c.name }} ({{ c.courseId }})
        </option>
      </select>

      <div class="form-actions">
        <button type="submit" :disabled="!canEnroll">
          {{ saving ? 'Enrolling…' : 'Enroll Student' }}
        </button>
      </div>
    </form>
    <p v-if="students.all.length === 0 || courses.all.length === 0" class="hint">
      You need at least one student and one course before you can enroll.
    </p>
    <StatusMessage :type="status.type" :text="status.text" />
  </section>
</template>
