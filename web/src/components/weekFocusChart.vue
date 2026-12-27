<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ChevronRight } from '@lucide/vue'
</script>

<template>
  <section class="chart-card">
    <div class="title">
      <h2>近 7 天专注</h2>
      <RouterLink to="/review" class="review-link">
        去复盘
        <ChevronRight :size="16" />
      </RouterLink>
    </div>

    <div class="chart-placeholder">
      图表将在第 9 步完成
    </div>
  </section>
</template>

<style scoped>
.chart-card {
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 16px 18px;
}

.title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

.review-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text-2);
}

.chart-placeholder {
  display: grid;
  place-items: center;
  height: 184px;
  margin-top: 12px;
  border: 1px dashed var(--line);
  border-radius: 8px;
  color: var(--text-3);
  font-size: 13px;
}
</style>
