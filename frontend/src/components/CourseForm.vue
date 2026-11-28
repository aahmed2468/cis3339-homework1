<script setup>
import { reactive, ref } from 'vue'
import { useCoursesStore } from '@/stores/courses'
import StatusMessage from './StatusMessage.vue'
import { useStatus } from '@/composables/useStatus'

const store = useCoursesStore()
const { status, success, error, clear } = useStatus()
const form = reactive({ courseId: '', name: '' })
const saving = ref(false)

async function onSubmit() {
  clear()
  if (!form.courseId.trim() || !form.name.trim()) {
    error('Class ID and class name are required.')
    return
  }
  saving.value = true
  try {
    await store.add({ ...form })
    success(`Course ${form.courseId} added successfully!`)
    Object.assign(form, { courseId: '', name: '' })
  } catch (e) {
    error(e.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="card">
    <h1>Add a Course</h1>
    <form class="stacked-form" novalidate @submit.prevent="onSubmit">
      <label for="courseId">Class ID:</label>
      <input id="courseId" v-model="form.courseId" type="text" placeholder="CIS 3339" required />

      <label for="courseName">Class Name:</label>
      <input
        id="courseName"
        v-model="form.name"
        type="text"
        placeholder="Enterprise Applications Development"
        required
      />

      <div class="form-actions">
        <button type="submit" :disabled="saving">{{ saving ? 'Adding…' : 'Add Course' }}</button>
      </div>
    </form>
    <StatusMessage :type="status.type" :text="status.text" />
  </section>
</template>
