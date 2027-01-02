<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { ChevronRight } from '@lucide/vue';
import TaskItem from '@/components/TaskItem.vue'
import type { Quadrant } from '@/types/index.ts'

// type Quadrant = 'q1' | 'q2' | 'q3' | 'q4'

interface TaskListItem {
  id: string
  done: boolean
  title: string
  plannedPomodoros: number
  completedPomodoros: number
  quadrant: Quadrant
  quadrantLabel: string
}

defineProps <{
  tasks: TaskListItem[]
}>()



</script>


<template>
  <section class="tasklist">
    <!-- 表头 -->
    <div class="title">
      <h2>今日待办</h2>
      <RouterLink to="/tasks" class="all-tasks-link">
        全部待办
        <ChevronRight :size="16" />
      </RouterLink>
    </div>

    <template v-if="tasks.length > 0">
      <TaskItem
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        @toggle="$emit('toggle', $event)"
      />
    </template>
    <p v-else class="empty">暂无待办</p>
  </section>
</template>

<style scoped>
.tasklist {
  height: 421px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding:16px 18px;
  overflow: hidden;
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

.title a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text-2);
}

.empty {
  margin: 16px 0 0;
  font-size: 13px;
  color: var(--text-3);
  text-align: center;
}
</style>