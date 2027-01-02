<script setup lang="ts">
import { computed } from 'vue'
import type { Task } from '@/types'
import { RouterLink } from 'vue-router'
import { GripVertical, Play, Timer, X } from '@lucide/vue'
import { localDate, shiftDays } from '@/utils/date'

interface TaskCardItem extends Task {
  completedPomodoros: number
}

const props = defineProps<{
  task: TaskCardItem
}>()

const dueText = computed(() => {
  const dueDate = props.task.dueDate

  if (!dueDate) return '不限'

  const today = localDate()
  if (dueDate === today) return '今天'
  if (dueDate === shiftDays(today, 1)) return '明天'

  const date = new Date(`${dueDate}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dueDate

  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return weekdays[date.getDay()]
})
</script>

<template>
  <article class="overall">
    <div class="left">
      <GripVertical class="grip" :size="16" aria-hidden="true" />
      <input type="checkbox" class="task-check" :checked="task.done" @change="$emit('toggle', task.id)"/>
      <div class="title">
        <h2  :class="{ done: task.done }">{{ task.title }}</h2>
        <div class="title-bottom">
          <div class="tb-left">
            <Timer :size="14" aria-hidden="true" />
            <span>{{ task.completedPomodoros }} / {{ task.plannedPomodoros }}</span>
          </div>
          <span>{{ dueText }}</span>
        </div>
      </div>
    </div>

    <div class="right">
      <RouterLink :to="{ path: '/focus', query: { taskId: task.id } }" class="focus-link">
        <Play :size="14" aria-hidden="true" />
        <span>专注</span>
      </RouterLink>
    </div>

    <button type="button" class="remove-btn" aria-label="删除任务" @click="$emit('remove', task.id)" >
      <X :size="14" aria-hidden="true" />
    </button>
  </article>
</template>

<style scoped>
.overall {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  box-sizing: border-box;
  height: 54px;
  width: 100%;
  padding: 0 12px;
  background-color: var(--card-2);
  border: 1px solid var(--line);
  border-radius: 9px;
}

.left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.grip {
  flex-shrink: 0;
  color: var(--text-3);
}

.task-check {
  flex-shrink: 0;
  box-sizing: border-box;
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

.title {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.title h2 {
  margin: 0;
  overflow: hidden;
  /* color: var(--text); */
  font-size: 14px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.done {
  text-decoration: line-through;
  text-decoration-thickness: 2px;
  color: var(--text-3)
}

.title-bottom {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-2);
  font-size: 12px;
}

.tb-left {
  display: flex;
  align-items: center;
  gap: 4px;
}

.right {
  flex-shrink: 0;
}

.focus-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  box-sizing: border-box;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--text);
  font-size: 13px;
}

.focus-link:hover {
  background-color: var(--button);
}

.remove-btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background-color: transparent;
  color: var(--text-3);
  cursor: pointer;
  opacity: 0;
}

.overall:hover .remove-btn,
.overall:focus-within .remove-btn {
  opacity: 1;
}
</style>
