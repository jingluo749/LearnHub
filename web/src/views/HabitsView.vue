<script setup lang="ts">
import { Check, Languages, Plus, BookOpen, Dumbbell, BedDouble, X } from '@lucide/vue'
import { useHabitStore } from '@/stores/habits';
import { computed, onMounted, ref } from 'vue'
import { calcLongestStreak, shiftDays, localDate } from '@/utils/date';
import type { Component } from 'vue';     // 让数据类型可以是组件
import YearHeatmap from '@/components/YearHeatmap.vue';

const habitStore = useHabitStore()

onMounted(() => {
  habitStore.fetchAll()
})

// 卡片的数据
const habitCards = computed(() => {
  const habitfinished = habitStore.habitswithStats.filter(h => h.checkedToday).length
  const habittotal = habitStore.list.length

  const timeNowMax = Math.max(
    0,
    ...habitStore.habitswithStats.map((habit) => habit.streakDays),
  )

  const timeMax = Math.max(
    0,
    ...habitStore.habitswithStats.map((habit) =>
      calcLongestStreak(
        habitStore.checkins
          .filter((checkin) => checkin.habitId === habit.id)
          .map((checkin) => checkin.date),
      ),
    ),
  )

  const today = localDate()
  const yearAgo = shiftDays(today, -364)
  const yearAgoDate = habitStore.checkins.filter((checkins) => checkins.date >= yearAgo)
  const yearAgoCheck = yearAgoDate.map(c => c.date)
  const yearAgoLong = new Set(yearAgoCheck).size
  return { habitfinished, habittotal, timeNowMax, timeMax, yearAgoLong }
})

// 我的习惯部分
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

const HABIT_ICONS: Record<string, Component> = {
  languages: Languages,
  'book-open': BookOpen,
  dumbbell: Dumbbell,
  'bed-double': BedDouble,
}

const HABIT_ICON_OPTIONS = [
  { key: 'languages', label: '语言' },
  { key: 'book-open', label: '阅读' },
  { key: 'dumbbell', label: '运动' },
  { key: 'bed-double', label: '睡眠' },
]

const isHabitFormOpen = ref(false)
const habitName = ref('')
const selectedIcon = ref('languages')
const formError = ref('')
const submitting = ref(false)

function openHabitForm() {
  habitName.value = ''
  selectedIcon.value = 'languages'
  formError.value = ''
  isHabitFormOpen.value = true
}

function closeHabitForm() {
  if (submitting.value) return

  isHabitFormOpen.value = false
  formError.value = ''
}

async function submitHabit() {
  if (submitting.value) return

  const name = habitName.value.trim()

  if (!name) {
    formError.value = '请输入习惯名称'
    return
  }

  submitting.value = true
  formError.value = ''

  try {
    const created = await habitStore.addHabit(name, selectedIcon.value)

    if (!created) {
      formError.value = habitStore.error ?? '新增习惯失败'
      return
    }

    isHabitFormOpen.value = false
    habitName.value = ''
  } finally {
    submitting.value = false
  }
}

const weekDays = computed(() => {
  const today = localDate()

  return Array.from({ length: 7 }, (_, index) => {
    const date = shiftDays(today, index - 6)
    const weekday = WEEKDAYS[new Date(`${date}T00:00:00`).getDay()]

    return {
      date,
      label: index === 6 ? '今天' : weekday
    }
  })
})

function hasCheckIn(habitId: string, date: string) {
  return habitStore.checkins.some(
    (checkin) => checkin.habitId === habitId && checkin.date === date,
  )
}
</script>

<template>
  <!-- 顶部 -->
  <section class="top">
    <div class="top-left">
      <h2>打卡</h2>
      <span>每天做到一点点</span>
    </div>

    <div class="top-right">
      <button type="button" class="new-habit-btn" @click="openHabitForm">
        <Plus :size="16" aria-hidden="true" />
        <span>新建习惯</span>
      </button>
    </div>
  </section>

  <!-- 四个卡片 -->
  <section class="fourcard">
    <div class="stat-card card1">
      <span class="stat-label">今天</span>
      <span class="stat-value">
        <p class="stat-number">{{ habitCards.habitfinished }}</p>/ {{ habitCards.habittotal }} 个习惯
      </span>
    </div>

    <div class="stat-card card2">
      <span class="stat-label">当前连续</span>
      <span class="stat-value">
        <p class="stat-number">{{ habitCards.timeNowMax }}</p>天
      </span>
    </div>

    <div class="stat-card card3">
      <span class="stat-label">最长连续</span>
      <span class="stat-value">
        <p class="stat-number">{{ habitCards.timeMax }}</p>天
      </span>
    </div>

    <div class="stat-card card4">
      <span class="stat-label">近一年打卡</span>
      <span class="stat-value">
        <p class="stat-number">{{ habitCards.yearAgoLong }}</p>天
      </span>
    </div>
  </section>

  <!-- 打卡区域 -->
  <section class="habitrow">
    <div class="habitrow-top">
      <h2>我的习惯</h2>
      <div class="week">
        <span v-for="day in weekDays" :key="day.date" class="week-day">{{ day.label }}</span>
      </div>
    </div>

    <!-- 习惯的内容区域 -->
    <div v-for="habit in habitStore.habitswithStats" :key="habit.id" class="habitrow-content">
      <div class="content-left">
        <span class="habit-icon" aria-hidden="true">
          <component :is="HABIT_ICONS[habit.icon] ?? BookOpen" :size="20" />
        </span>

        <div class="con-left-title">
          <p class="habit-name">{{ habit.name }}</p>
          <span class="habit-streak">
            {{ habit.checkedToday
              ? `已连续 ${habit.streakDays} 天`
              : `已连续 ${habit.streakDays} 天，今天还没打卡`
            }}
          </span>
        </div>

        <div class="content-right">
          <div class="con-right-show">
            <button v-for="day in weekDays" :key="day.date" type="button" class="habit-check" :class="{
              checked: hasCheckIn(habit.id, day.date),
              today: day.date === localDate(),
            }" :aria-label="`${habit.name} ${day.date} 打卡状态`"></button>
          </div>

          <div class="con-right-button">
            <button type="button" class="habit-action" :class="{ checked: habit.checkedToday}" @click="habitStore.toggleCheckIn(habit.id)">
              <Check v-if="!habit.checkedToday" :size="14" aria-hidden="true" />
              <span>{{ habit.checkedToday ? '取消打卡' : '打卡' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    <p v-if="habitStore.habitswithStats.length === 0" class="empty">
      还没有习惯
    </p>
  </section>

  <!-- 热力图 -->
  <section class="yearheatmap">
    <YearHeatmap :checkins="habitStore.checkins"/>
  </section>

  <!-- 新建习惯弹窗 -->
  <div
    v-if="isHabitFormOpen"
    class="habit-modal-mask"
    @click.self="closeHabitForm"
  >
    <form
      class="habit-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-form-title"
      @submit.prevent="submitHabit"
    >
      <div class="modal-head">
        <h2 id="habit-form-title">新建习惯</h2>
        <button
          type="button"
          class="modal-close"
          aria-label="关闭"
          @click="closeHabitForm"
        >
          <X :size="18" aria-hidden="true" />
        </button>
      </div>

      <label class="form-field">
        <span>习惯名称</span>
        <input
          v-model="habitName"
          class="habit-name-input"
          type="text"
          placeholder="例如：每天阅读 20 分钟"
          maxlength="30"
          autofocus
        />
      </label>

      <div class="form-field">
        <span>选择图标</span>

        <div class="icon-options">
          <button
            v-for="option in HABIT_ICON_OPTIONS"
            :key="option.key"
            type="button"
            class="icon-option"
            :class="{ active: selectedIcon === option.key }"
            :aria-label="`选择${option.label}图标`"
            :aria-pressed="selectedIcon === option.key"
            @click="selectedIcon = option.key"
          >
            <component :is="HABIT_ICONS[option.key] ?? BookOpen" :size="20" />
          </button>
        </div>
      </div>

      <p v-if="formError" class="form-error">{{ formError }}</p>

      <div class="modal-actions">
        <button
          type="button"
          class="cancel-btn"
          @click="closeHabitForm"
        >
          取消
        </button>
        <button
          type="submit"
          class="save-btn"
          :disabled="submitting"
        >
          {{ submitting ? '创建中...' : '创建习惯' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.top-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.top-left h2 {
  margin: 0;
  color: var(--text);
  font-size: 22px;
  font-weight: 700;
}

.top-left span {
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.4;
}

.new-habit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 36px;
  padding: 0 16px;
  border: 0;
  border-radius: 9px;
  background-color: var(--button);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.fourcard {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  min-height: 85px;
  padding: 16px 18px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
}

.stat-label {
  color: var(--text-2);
  font-size: 12px;
}

.stat-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  color: var(--text-2);
  font-size: 13px;
}

.stat-number {
  display: inline;
  margin: 0;
  color: var(--text);
  font-size: 26px;
  font-weight: 700;
  line-height: 1;
}

.habitrow {
  box-sizing: border-box;
  margin-top: 16px;
  padding: 16px 18px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
}

.habitrow-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 34px;
  gap: 16px;
}

.habitrow-top h2 {
  margin: 0;
  color: var(--text);
  font-size: 15px;
  font-weight: 600;
}

.week {
  display: grid;
  grid-template-columns: repeat(7, 52px);
  margin-right: 174px;
  color: var(--text-3);
  font-size: 12px;
  text-align: center;
}

.week-day {
  color: var(--text-3);
  font-size: 12px;
  text-align: center;
}

.week-day:last-child {
  color: var(--text);
}

.habitrow-content {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  min-height: 76px;
  border-top: 1px solid var(--line);
}

.content-left {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  min-width: 0;
}

.habit-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  background-color: var(--card-2);
  border-radius: 10px;
  color: var(--primary);
}

.con-left-title {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 4px;
  min-width: 0;
}

.habit-name {
  margin: 0;
  overflow: hidden;
  color: var(--text);
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.habit-streak {
  color: var(--text-3);
  font-size: 12px;
}

.content-right {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 24px;
}

.con-right-show {
  display: grid;
  grid-template-columns: repeat(7, 52px);
  justify-items: center;
}

.habit-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 7px;
  background-color: var(--card-2);
  color: #fff;
  cursor: pointer;
}

.habit-check.checked {
  background-color: var(--primary);
  border-color: var(--primary);
}

.habit-check.today:not(.checked) {
  border-style: dashed;
  border-color: var(--primary);
}

.con-right-button {
  display: flex;
  justify-content: flex-end;
  width: 150px;
}

.habit-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 16px;
  border: 0;
  border-radius: 9px;
  background-color: var(--button);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}

.habit-action.checked {
  background-color: transparent;
  border: 1px solid var(--line);
  color: var(--text);
}

.empty {
  margin: 16px 0 0;
  color: var(--text-3);
  font-size: 12px;
  text-align: center;
}

.yearheatmap {
  box-sizing: border-box;
  min-height: 164px;
  margin-top: 16px;
  padding: 16px 18px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  color: var(--text-3);
}

.habit-modal-mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: rgba(4, 8, 18, 0.72);
}

.habit-modal {
  box-sizing: border-box;
  width: min(420px, 100%);
  padding: 20px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.modal-head h2 {
  margin: 0;
  color: var(--text);
  font-size: 16px;
  font-weight: 600;
}

.modal-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  background-color: transparent;
  color: var(--text-2);
  cursor: pointer;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.form-field > span {
  color: var(--text-2);
  font-size: 12px;
}

.habit-name-input {
  box-sizing: border-box;
  width: 100%;
  height: 38px;
  padding: 0 12px;
  background-color: var(--card-2);
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--text);
  font-size: 13px;
  outline: none;
}

.habit-name-input::placeholder {
  color: var(--text-3);
}

.habit-name-input:focus {
  border-color: var(--primary);
}

.icon-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.icon-option {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  background-color: var(--card-2);
  border: 1px solid transparent;
  border-radius: 10px;
  color: var(--text-2);
  cursor: pointer;
}

.icon-option.active {
  background-color: var(--primary-wash);
  border-color: var(--primary);
  color: var(--primary);
}

.form-error {
  margin: 0 0 12px;
  color: var(--bad);
  font-size: 12px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.cancel-btn,
.save-btn {
  height: 36px;
  padding: 0 16px;
  border-radius: 9px;
  font-size: 13px;
  cursor: pointer;
}

.cancel-btn {
  background-color: transparent;
  border: 1px solid var(--line);
  color: var(--text-2);
}

.save-btn {
  background-color: var(--button);
  border: 0;
  color: #fff;
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

@media (max-width: 1100px) {
  .fourcard {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
