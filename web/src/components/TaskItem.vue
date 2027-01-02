<script setup lang="ts">
import { Timer } from '@lucide/vue'
import type { Quadrant } from '@/types/index.ts'

// type Quadrant = 'q1' | 'q2' | 'q3' | 'q4'

interface task {
  id: string
  done: boolean
  title: string
  plannedPomodoros: number
  completedPomodoros: number
  quadrant: Quadrant
  quadrantLabel: string
}

defineProps<{
  task: task
}>()

const emit = defineEmits<{
  toggle: [id: string]
}>()
</script>

<template>
  <section class="taskItem">
    <div class="task-left">
      <input type="checkbox" :id="task.id" :checked="task.done" class="task-check" @change="emit('toggle', task.id)" />
      <label :for="task.id" :class="{ done: task.done }">{{ task.title }}</label>
    </div>
    <div class="task-right">
      <div class="jindu">
        <Timer class="icon" :size="18" />
        <span>{{ task.completedPomodoros }}/{{ task.plannedPomodoros }}</span>
      </div>
      <span class="quadrant" :class="task.quadrant">
        <span class="dot"></span>{{ task.quadrantLabel }}
      </span>
    </div>
  </section>
</template>

<style scoped>
.taskItem {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: 61px;
  border-bottom: 1px solid var(--line);
}

.task-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.task-left input {
  margin-right: 10px;
}

.task-left label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.done {
  text-decoration: line-through;
  text-decoration-thickness: 2px;
  color: var(--text-3)
}

.task-check {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  margin: 0;
  appearance: none;
  border: 1px solid var(--line);
  border-radius: 5px;
  background-color: transparent;
  position: relative;
  cursor: pointer;
}

.task-check:checked {
  background-color: var(--primary);
  border-color: var(--primary);
}

.task-check::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 1px;
  width: 5px;
  height: 9px;
  border: solid var(--text);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
  opacity: 0;
}

.task-check:checked::after {
  opacity: 1;
}

.task-right {
  display: flex;
  width: 180px;
  align-items: center;
  flex-shrink: 0;
}

.jindu {
  display: flex;
  align-items: center;
  margin-right: 10px;
  color: var(--text-2)
}

.icon {
  width: 22px;
  height: 22px;
  margin-right: 5px
}

.jindu span {
  font-size: 12px;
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
</style>