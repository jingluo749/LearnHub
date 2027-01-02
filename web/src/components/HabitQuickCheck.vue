<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import { RouterLink } from 'vue-router'
import { ChevronRight, Flame } from '@lucide/vue'

interface HabitCheckItem {
  id: string
  title: string
  icon: Component
  streakDays: number
  checkedToday: boolean
}

const props = defineProps<{
  habits: HabitCheckItem[]
}>()

const sortedHabits = computed(() =>
  [...props.habits].sort((a, b) => b.streakDays - a.streakDays),
)
</script>

<template>
  <section class="habit-list">
    <div class="title">
      <h2>今日打卡</h2>
      <RouterLink to="/habits" class="all-link">
        全部习惯
        <ChevronRight :size="16" />
      </RouterLink>
    </div>

    <ul v-if="sortedHabits.length > 0" class="habit-rows">
      <li
        v-for="habit in sortedHabits"
        :key="habit.id"
        class="habit-row"
      >
        <div class="habit-left">
          <component :is="habit.icon" class="habit-icon" :size="18" />
          <span class="habit-name">{{ habit.title }}</span>
        </div>

        <div class="habit-right">
          <span class="streak">
            <Flame :size="14" />
            {{ habit.streakDays }}天
          </span>
          <input
            type="checkbox"
            class="habit-check"
            :checked="habit.checkedToday"
            :aria-label="`${habit.title}今日打卡`"
          />
        </div>
      </li>
    </ul>

    <p v-else class="empty">暂无习惯</p>
  </section>
</template>

<style scoped>
.habit-list {
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 16px 18px;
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

.all-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text-2);
}

.habit-rows {
  margin: 0;
  padding: 0;
  list-style: none;
}

.habit-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  height: 53px;
  border-bottom: 1px solid var(--line);
}

.habit-row:last-child {
  border-bottom: none;
}

.habit-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.habit-icon {
  flex-shrink: 0;
  color: var(--text-2);
}

.habit-name {
  overflow: hidden;
  font-size: 14px;
  color: var(--text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.habit-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.streak {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-2);
  white-space: nowrap;
}

.habit-check {
  width: 18px;
  height: 18px;
  margin: 0;
  flex-shrink: 0;
  accent-color: var(--primary);
}

.empty {
  margin: 16px 0 0;
  font-size: 13px;
  color: var(--text-3);
  text-align: center;
}
</style>
