<script setup>
import { reactive, ref, computed } from 'vue'
import { useStudentsStore } from '@/stores/students'
import StatusMessage from './StatusMessage.vue'
import { useStatus } from '@/composables/useStatus'

const store = useStudentsStore()
const { status, success, error, clear } = useStatus()

const form = reactive({ name: '', studentId: '', phone: '', zip: '' })
const saving = ref(false)

const isComplete = computed(() => Object.values(form).every((v) => String(v).trim() !== ''))

async function onSubmit() {
  clear()
  if (!isComplete.value) {
    error('All fields (name, ID, phone, zip) are required.')
    return
  }
  saving.value = true
  try {
    await store.add({ ...form })
    success(`Student ${form.name} added successfully!`)
    Object.assign(form, { name: '', studentId: '', phone: '', zip: '' })
  } catch (e) {
    error(e.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="card">
    <h1>Add a Student</h1>
    <form class="stacked-form" novalidate @submit.prevent="onSubmit">
      <label for="addName">Name:</label>
      <input id="addName" v-model="form.name" type="text" required />

      <label for="addId">ID:</label>
      <input id="addId" v-model="form.studentId" type="number" required />

      <label for="addPhone">Phone:</label>
      <input id="addPhone" v-model="form.phone" type="tel" required />

      <label for="addZip">Zip:</label>
      <input id="addZip" v-model="form.zip" type="text" inputmode="numeric" required />

      <div class="form-actions">
        <button type="submit" :disabled="saving">
          {{ saving ? 'Adding…' : 'Add Student' }}
        </button>
      </div>
    </form>
    <StatusMessage :type="status.type" :text="status.text" />
  </section>
</template>
