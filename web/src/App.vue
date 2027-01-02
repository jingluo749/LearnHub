<script setup lang="ts">
import { RouterView } from 'vue-router'
import { onMounted } from 'vue';
import { useFocusStore } from '@/stores/focus';

const focusStore = useFocusStore()
focusStore.restore()
onMounted(() => {

})
</script>

<template>
  <RouterView />
</template>
