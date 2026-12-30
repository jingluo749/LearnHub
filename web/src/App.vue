<script setup lang="ts">
import { RouterView } from 'vue-router'
import { onMounted } from 'vue';
import { useFocusStore } from '@/stores/focus';

const focusStore = useFocusStore()

onMounted(() => {
  focusStore.restore()
})
</script>

<template>
  <RouterView />
</template>
