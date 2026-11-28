<script setup>
import { ref } from 'vue'
import { useStudentsStore } from '@/stores/students'
import StudentSearch from '@/components/StudentSearch.vue'
import StudentForm from '@/components/StudentForm.vue'
import StudentTable from '@/components/StudentTable.vue'
import StatusMessage from '@/components/StatusMessage.vue'
import { useStatus } from '@/composables/useStatus'

const store = useStudentsStore()
const { status, success, error, clear } = useStatus()
const hasSearched = ref(false)

async function onDelete(student) {
  clear()
  if (!window.confirm(`Delete student ${student.name}?`)) return
  try {
    const data = await store.remove(student.studentId)
    success(data.message)
  } catch (e) {
    error(e.message)
  }
}
</script>

<template>
  <div class="grid">
    <StudentSearch @searched="hasSearched = true" />
    <StudentForm />
  </div>

  <section class="card">
    <h2>Result:</h2>
    <StatusMessage :type="status.type" :text="status.text" />
    <StudentTable
      :students="store.results"
      show-actions
      :empty-text="hasSearched ? 'No matching students.' : 'Search for a student to see results.'"
      @delete="onDelete"
    />
  </section>
</template>
