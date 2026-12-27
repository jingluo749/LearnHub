<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'

const props = defineProps<{
  icon: Component
  title: string
  value: number
  total?: number
  unit?: string
  progress?: number
  hint?: string
}>()

// 计算进度条
const progressWidth = computed(() => {
  const p = props.progress ?? 0
  return `${Math.min(Math.max(p, 0), 1) * 100}%`
})

</script>

<template>
  <section class="card">
    <div class="card-icon">
      <component :is="icon" :size="22" />
    </div>
    <!-- 内容 -->
    <div class="content">
      <h2>{{ title }}</h2>
      <div class="math">
        <span class="value">{{ value }}</span>
        <span v-if="total !== undefined" class="total">/ {{ total }}</span>
        <span v-if="unit !== undefined" class="unit">{{ unit }}</span>
      </div>

      <div v-if="progress !== undefined" class="progress">
        <div class="progress-fill" :style="{ width: progressWidth }"></div>
      </div>

      <div v-if="hint !== undefined" class="hint">{{ hint }}</div>
    </div>

  </section>
</template>

<style scoped>
.card {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 14px 16px;
  background-color: var(--card);
  border-radius: 12px;
  border: 1px solid var(--line)
}

.card-icon {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  background-color: var(--card-2);
  border-radius: 12px;
  margin-right: 12px;
  color: var(--primary);
}

.content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.content h2 {
  font-size: 15px;
  color: var(--text-2);
  font-weight: 700;
  margin: 0;
}

.math {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-top: 4px;
}

.value {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
}

.total,
.unit {
  font-size: 13px;
  color: var(--text-2)
}

.progress {
  width: 100%;
  height: 6px;
  margin-top: 8px;
  border-radius: 3px;
  background-color: var(--line);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 3px;
  background-color: var(--primary);
  transition: width 0.3s;
}

.hint {
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-3)
}
</style>