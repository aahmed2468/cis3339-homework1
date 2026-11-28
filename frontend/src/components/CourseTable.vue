<script setup>
defineProps({
  courses: { type: Array, required: true },
})
const emit = defineEmits(['delete'])
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th scope="col">Class ID</th>
          <th scope="col">Class Name</th>
          <th scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course.courseId">
          <td>{{ course.courseId }}</td>
          <td>{{ course.name }}</td>
          <td>
            <button
              type="button"
              class="danger"
              :aria-label="`Delete course ${course.courseId}`"
              @click="emit('delete', course)"
            >
              Delete
            </button>
          </td>
        </tr>
        <tr v-if="courses.length === 0">
          <td colspan="3" class="empty">No courses yet. Add one above.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
