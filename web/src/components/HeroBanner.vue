<script setup lang="ts">
defineProps<{
  greeting: string
  dateText: string
  remainingTomatoes: number
}>()



</script>

<template>
  <section class="banner">
    <div class="left-tt">
      <h2>{{ greeting }}，今天还差{{ remainingTomatoes }}个番茄达标</h2>
      <span>{{ dateText }}</span>
    </div>

    <section class="right-tt">
      <h2>积少成多，功不唐捐</h2>
    </section>
  </section>
</template>


<style scoped>
.banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: 124px;
  background: url(@/assets/banner-mountain.svg) no-repeat center center/cover scroll;
  border-radius: 12px;
  padding: 0 28px;
}
.left-tt h2 {
  margin: 5px 0;
}

.left-tt span {
  color: var(--text-2)
}

</style>