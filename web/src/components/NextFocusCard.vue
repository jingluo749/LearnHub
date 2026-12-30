<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Play, Target } from '@lucide/vue'
import type { Quadrant } from '@/types/index.ts'

// type Quadrant = 'q1' | 'q2' | 'q3' | 'q4'

interface NextFocusTask {
  id: string
  title: string
  quadrant: Quadrant
  quadrantLabel: string
  plannedPomodoros: number
  completedPomodoros: number
}

defineProps<{
  task?: NextFocusTask
}>()
</script>

<template>
  <section class="next-card">
    <div class="icon-box">
      <Target :size="22" />
    </div>

    <div class="content">
      <span class="eyebrow">接着做</span>

      <template v-if="task">
        <h3 class="task-title">{{ task.title }}</h3>

        <div class="meta">
          <span class="quadrant" :class="task.quadrant">
            <span class="dot"></span>{{ task.quadrantLabel }}
          </span>
          <span class="meta-text">
            预计 {{ task.plannedPomodoros }} 个番茄，已完成 {{ task.completedPomodoros }} 个
          </span>
        </div>
      </template>

      <h3 v-else class="task-title">还没有待办任务</h3>
    </div>

    <RouterLink class="start-btn" :to="task
      ? { path: '/focus', query: { taskId: task.id } }
      : { path: '/focus' }">
      <Play :size="16" />
      开始专注
    </RouterLink>
  </section>
</template>

<style scoped>
.next-card {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 16px 18px;
  background-color: var(--card);
  border: 1px solid var(--primary);
  border-radius: 12px;
}

.icon-box {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background-color: var(--card-2);
  color: var(--primary);
}

.content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.eyebrow {
  font-size: 12px;
  color: var(--text-2);
}

.task-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
}

.meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.quadrant {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  background-color: var(--card-2);
  color: var(--text-2);
  font-size: 12px;
  white-space: nowrap;
}

.quadrant.q1 {
  --tag-color: var(--q1);
}

.quadrant.q2 {
  --tag-color: var(--q2);
}

.quadrant.q3 {
  --tag-color: var(--q3);
}

.quadrant.q4 {
  --tag-color: var(--q4);
}

.dot {
  flex-shrink: 0;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background-color: var(--tag-color);
}

.meta-text {
  font-size: 12px;
  color: var(--text-2);
}

.start-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  height: 46px;
  padding: 0 24px;
  border-radius: 9px;
  background-color: var(--button);
  color: var(--text);
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 0.2s;
}

.start-btn:hover {
  background-color: var(--primary);
}
</style>
