<script setup lang="ts">
import { onMounted } from 'vue'
import { useTaskStore } from '@/stores/tasks';


const taskStore = useTaskStore()
onMounted(() => taskStore.fetchAll())
</script>


<template>
  待办
  <p v-if="taskStore.loading">加载中…</p>
  <p v-else-if="taskStore.error">{{ taskStore.error }}</p>
  <ul v-else>
    <li v-for="t in taskStore.list" :key="t.id">{{ t.title }}（{{ t.quadrant }}）</li>
  </ul>
</template>