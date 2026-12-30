<script setup lang="ts">
import { useFocusStore } from '@/stores/focus';
import { onMounted } from 'vue'

const focusStore = useFocusStore()
onMounted(() => {
  focusStore.fetchAll()
})
</script>

<template>
  专注
</template>