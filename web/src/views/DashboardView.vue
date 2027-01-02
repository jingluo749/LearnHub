<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { Component } from 'vue'
import { BedDouble, BookOpen, CalendarCheck, Coins, Dumbbell, Languages, ListTodo, Timer } from '@lucide/vue'
import HabitQuickCheck from '@/components/HabitQuickCheck.vue';
import HeroBanner from '@/components/HeroBanner.vue'
import TodayTaskList from '@/components/TodayTaskList.vue';
import WeekFocusChart from '@/components/weekFocusChart.vue';
import StatCard from '@/components/StatCard.vue';
import NextFocusCard from '@/components/NextFocusCard.vue';
import type { Quadrant } from '@/types/index.ts';

import { localDate } from '@/utils/date';
import { useTaskStore } from '@/stores/tasks';
import { useFocusStore } from '@/stores/focus';
import { useHabitStore } from '@/stores/habits';

// 从localStotage中调取数据
const taskStore = useTaskStore()
const focusStore = useFocusStore()
const habitStore = useHabitStore()

onMounted(() => {
  taskStore.fetchAll()
  focusStore.fetchAll()
  habitStore.fetchAll()
})


// 给表头的假数据
const dailyGoal = ref(4)

const completedTomatoes = computed(() => {
  const today = localDate()

  return focusStore.list.filter(
    (session) =>
      session.type === 'focus' &&
      localDate(new Date(session.startTime)) === today,
  ).length
})

const remainingTomatoes = computed(() =>
  Math.max(dailyGoal.value - completedTomatoes.value, 0),
)

function greetAt(time: number) {
  if (time <= 12) {
    return '早上好'
  } else if (time >= 18) {
    return '晚上好'
  } else {
    return '下午好'
  }
}

const greeting = greetAt(new Date().getHours())

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

const now = new Date()
const dateText = `${now.getMonth() + 1}月${now.getDate()}日，${WEEKDAYS[now.getDay()]}`

// 给卡片的数据
const todayFocusMinutes = computed(() => {    //计算每日专注时间
  const today = localDate()

  return focusStore.list
    .filter(
      (session) => session.type === 'focus' && localDate(new Date(session.startTime)) === today)
    .reduce((sum, session) => sum + session.minutes, 0)
})

const doneTaskCount = computed(() =>         //计算已完成的待办
  taskStore.list.filter((tasks) => tasks.done == true).length
)

const checkedHabitCount = computed(() =>     //计算已打卡的习惯
  habitStore.habitswithStats.filter((habit) => habit.checkedToday).length
)

interface StatCardItem {
  icon: Component
  title: string
  value: number
  total?: number
  unit: string
  progress?: number
  hint?: string
}

const statCards = computed<StatCardItem[]>(() => {
  const doneTasks = doneTaskCount.value
  const totalTasks = taskStore.list.length
  const checkedHabits = checkedHabitCount.value
  const totalHabits = habitStore.list.length

  return [
    {
      icon: Timer,
      title: '今日专注',
      value: todayFocusMinutes.value,
      total: 100,
      unit: '分钟',
      progress: todayFocusMinutes.value / 100,
    },
    {
      icon: ListTodo,
      title: '今日待办',
      value: doneTasks,
      total: totalTasks,
      unit: '项完成',
      progress: totalTasks > 0 ? doneTasks / totalTasks : 0,
    },
    {
      icon: CalendarCheck,
      title: '今日打卡',
      value: checkedHabits,
      total: totalHabits,
      unit: '个习惯',
      progress: totalHabits > 0 ? checkedHabits / totalHabits : 0,
    },
    {
      icon: Coins,
      title: '当前积分',
      value: 240,
      unit: '分',
      hint: '今天 +65',
    },
  ]
})

// “接着做”的假数据，后续改为从任务/专注数据计算

const QUADRANT_LABELS: Record<Quadrant, string> = {
  q1: '重要紧急',
  q2: '重要不紧急',
  q3: '紧急不重要',
  q4: '不重要不紧急',
}


const nextFocusTask = computed(() => {
  const taskList = taskStore.list.find((task) => task.done === false)
  if (!taskList) return

  return {
    id: taskList.id,
    title: taskList.title,
    quadrant: taskList.quadrant,
    quadrantLabel: QUADRANT_LABELS[taskList.quadrant],
    plannedPomodoros: taskList.plannedPomodoros,
    completedPomodoros: focusStore.list
      .filter((session) =>
        session.taskId === taskList.id && session.type === 'focus')
      .length,
  }
})

// const nextFocusTask = {
//   id: 'task-1',
//   title: '完成番茄钟刷新恢复',
//   quadrant: 'q1' as const,
//   quadrantLabel: '重要紧急',
//   plannedPomodoros: 4,
//   completedPomodoros: 2,
// }


// 今日待办假数据

// type Quadrant = 'q1' | 'q2' | 'q3' | 'q4'

// interface TaskListItem {
//   id: string
//   done: boolean
//   title: string
//   plannedPomodoros: number
//   completedPomodoros: number
//   quadrant: Quadrant
//   quadrantLabel: string
// }


const taskList = computed(() =>
  taskStore.list.map((task) => ({
    ...task,
    quadrantLabel: QUADRANT_LABELS[task.quadrant],
    completedPomodoros: focusStore.list.filter(
      (session) => session.type === 'focus' && session.taskId === task.id,
    ).length,
  }))
)

// const taskList: TaskListItem[] = [
//   { id: 'task-1', done: false, title: '完成番茄钟刷新恢复', plannedPomodoros: 4, completedPomodoros: 2, quadrant: 'q1', quadrantLabel: '重要紧急' },
//   { id: 'task-2', done: false, title: '提交操作系统实验报告', plannedPomodoros: 2, completedPomodoros: 1, quadrant: 'q1', quadrantLabel: '重要紧急' },
//   { id: 'task-3', done: false, title: '读《深度工作》第 2 章', plannedPomodoros: 2, completedPomodoros: 0, quadrant: 'q2', quadrantLabel: '重要不紧急' },
//   { id: 'task-4', done: false, title: '回复社团活动邮件', plannedPomodoros: 1, completedPomodoros: 0, quadrant: 'q3', quadrantLabel: '紧急不重要' },
//   { id: 'task-5', done: true, title: '手写 Promise.all', plannedPomodoros: 1, completedPomodoros: 1, quadrant: 'q2', quadrantLabel: '重要不紧急' },
//   { id: 'task-6', done: true, title: '清理桌面文件', plannedPomodoros: 1, completedPomodoros: 0, quadrant: 'q4', quadrantLabel: '不重要不紧急' },
// ]



// 今日打卡的数据

// interface HabitCheckItem {
//   id: string
//   title: string
//   icon: Component
//   streakDays: number
//   checkedToday: boolean
// }

const HABIT_ICONS: Record<string, Component> = {
  languages: Languages,
  'book-open': BookOpen,
  dumbbell: Dumbbell,
  'bed-double': BedDouble,
}

const habitList = computed (() => 
  habitStore.habitswithStats.map((habit) => ({
    ...habit,
    title: habit.name,
    icon: HABIT_ICONS[habit.icon] ?? BookOpen,
  })),
)

// const habitList: HabitCheckItem[] = [
//   { id: 'habit-1', title: '背单词', icon: Languages, streakDays: 12, checkedToday: true },
//   { id: 'habit-2', title: '阅读20分钟', icon: BookOpen, streakDays: 12, checkedToday: true },
//   { id: 'habit-3', title: '运动30分钟', icon: Dumbbell, streakDays: 5, checkedToday: true },
//   { id: 'habit-4', title: '23:30前睡觉', icon: BedDouble, streakDays: 3, checkedToday: false },
// ]

</script>


<template>
  <!-- 表头 -->
  <div class="first-tt">
    <HeroBanner :greeting="greeting" :dateText="dateText" :remainingTomatoes="remainingTomatoes" />
  </div>
  <!-- 四个小模块 -->
  <section class="four-task">
    <StatCard v-for="card in statCards" :key="card.title" :icon="card.icon" :title="card.title" :value="card.value"
      :total="card.total" :unit="card.unit" :progress="card.progress" :hint="card.hint" />
  </section>
  <!-- 大区域 -->
  <section class="board">
    <!-- 左边区域 -->
    <div class="left-st">
      <NextFocusCard :task="nextFocusTask" class="focuscard" />
      <TodayTaskList :tasks="taskList" @toggle="taskStore.toggleTask" />
    </div>
    <!-- 右边区域 -->
    <div class="right-st">
      <WeekFocusChart class="weekfocus" />
      <HabitQuickCheck :habits="habitList" />
    </div>
  </section>
</template>

<style scoped>
.four-task {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin: 16px 0;
}

.board {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  gap: 16px;
}

.left-st,
.right-st {
  min-width: 0;
}

.focuscard {
  margin-bottom: 16px;
}

.weekfocus {
  margin-bottom: 16px;
}
</style>