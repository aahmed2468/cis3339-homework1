<script setup>
defineProps({
  type: { type: String, default: '' }, // 'success' | 'error' | 'info'
  text: { type: String, default: '' },
})
</script>

<template>
  <p
    v-if="text"
    class="status"
    :class="type"
    :role="type === 'error' ? 'alert' : 'status'"
    aria-live="polite"
  >
    {{ text }}
  </p>
</template>
