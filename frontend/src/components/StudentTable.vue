<script setup>
defineProps({
  students: { type: Array, required: true },
  showActions: { type: Boolean, default: false },
  emptyText: { type: String, default: 'No students to show.' },
})
const emit = defineEmits(['delete'])
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">ID</th>
          <th scope="col">Phone</th>
          <th scope="col">Zip</th>
          <th v-if="showActions" scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.studentId">
          <td>{{ student.name }}</td>
          <td>{{ student.studentId }}</td>
          <td>{{ student.phone }}</td>
          <td>{{ student.zip }}</td>
          <td v-if="showActions">
            <button
              type="button"
              class="danger"
              :aria-label="`Delete student ${student.name}`"
              @click="emit('delete', student)"
            >
              Delete
            </button>
          </td>
        </tr>
        <tr v-if="students.length === 0">
          <td :colspan="showActions ? 5 : 4" class="empty">{{ emptyText }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
