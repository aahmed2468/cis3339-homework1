<script setup>
import { ref } from 'vue'
import { useStudentsStore } from '@/stores/students'
import StatusMessage from './StatusMessage.vue'
import { useStatus } from '@/composables/useStatus'

const store = useStudentsStore()
const name = ref('')
const searched = ref(false)
const { status, error, clear } = useStatus()

const emit = defineEmits(['searched'])

async function onSearch() {
  clear()
  if (!name.value.trim()) {
    error('Please enter a student name to search.')
    return
  }
  try {
    const found = await store.search(name.value.trim())
    searched.value = true
    if (found.length === 0) error('Cannot find the student.')
    emit('searched')
  } catch (e) {
    error(e.message)
  }
}
</script>

<template>
  <section class="card">
    <h1>Search for a Student</h1>
    <form class="inline-form" @submit.prevent="onSearch">
      <label for="studentName">Student Name:</label>
      <input id="studentName" v-model="name" type="text" autocomplete="off" />
      <button type="submit" :disabled="store.loading">
        {{ store.loading ? 'Searching…' : 'Search' }}
      </button>
    </form>
    <StatusMessage :type="status.type" :text="status.text" />
  </section>
</template>
