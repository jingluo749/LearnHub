import { localDate } from "@/utils/date"
import { load, save } from "@/api/storage"
import type { FocusSession, Task, Habit, CheckIn } from "@/types"

function daysAgo(n: number): string {
  const date = new Date()
  date.setDate(date.getDate() - n)
  return localDate(date)
}

function isoAt(daysOffset: number, hour: number, minute= 0): string {
  const date = new Date()
  date.setDate(date.getDate() - daysOffset)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

const tasks: Task[] = [
  {
    id: 'task-1',
    done: false,
    title: '完成番茄钟刷新恢复',
    plannedPomodoros: 4,
    quadrant: 'q1',
    dueDate: localDate(),
    order: 1,
    createdAt: isoAt(2, 9),
  },
  {
    id: 'task-2',
    done: false,
    title: '提交操作系统实验报告',
    plannedPomodoros: 2,
    quadrant: 'q1',
    dueDate: localDate(),
    order: 2,
    createdAt: isoAt(2, 10),
  },
  {
    id: 'task-3',
    done: false,
    title: '读《深度工作》第 2 章',
    plannedPomodoros: 2,
    quadrant: 'q2',
    order: 3,
    createdAt: isoAt(3, 9),
  },
  {
    id: 'task-4',
    done: false,
    title: '回复社团活动邮件',
    plannedPomodoros: 1,
    quadrant: 'q3',
    order: 4,
    createdAt: isoAt(3, 10),
  },
  {
    id: 'task-5',
    done: true,
    title: '手写 Promise.all',
    plannedPomodoros: 1,
    quadrant: 'q2',
    order: 5,
    createdAt: isoAt(4, 9),
    completedAt: isoAt(1, 17),
  },
  {
    id: 'task-6',
    done: true,
    title: '清理桌面文件',
    plannedPomodoros: 1,
    quadrant: 'q4',
    order: 6,
    createdAt: isoAt(5, 9),
    completedAt: isoAt(2, 18),
  },
]

const focusSessions: FocusSession[] = [
  {
    id: 'session-today-1',
    taskId: 'task-1',
    startTime: isoAt(0, 9),
    endTime: isoAt(0, 9, 25),
    minutes: 25,
    type: 'focus',
  },
  {
    id: 'session-today-break',
    taskId: 'task-1',
    startTime: isoAt(0, 9, 25),
    endTime: isoAt(0, 9, 30),
    minutes: 5,
    type: 'short_break',
  },
  {
    id: 'session-today-2',
    taskId: 'task-1',
    startTime: isoAt(0, 10),
    endTime: isoAt(0, 10, 25),
    minutes: 25,
    type: 'focus',
  },
  {
    id: 'session-today-3',
    taskId: 'task-2',
    startTime: isoAt(0, 11),
    endTime: isoAt(0, 11, 25),
    minutes: 25,
    type: 'focus',
  },
]

const habits: Habit[] = [
  {
    id: 'habit-1',
    name: '背单词',
    icon: 'languages',
    createdAt: isoAt(20, 8),
  },
  {
    id: 'habit-2',
    name: '阅读20分钟',
    icon: 'book-open',
    createdAt: isoAt(20, 8),
  },
  {
    id: 'habit-3',
    name: '运动30分钟',
    icon: 'dumbbell',
    createdAt: isoAt(20, 8),
  },
  {
    id: 'habit-4',
    name: '23:30前睡觉',
    icon: 'bed-double',
    createdAt: isoAt(20, 8),
  },
]

const streakPlan = [
  { habitId: 'habit-1', days: 12, includeToday: true },
  { habitId: 'habit-2', days: 12, includeToday: true },
  { habitId: 'habit-3', days: 5, includeToday: true },
  { habitId: 'habit-4', days: 3, includeToday: false },
]

const checkins: CheckIn[] = [

]

for (const plan of streakPlan) {
  const startOffset = plan.includeToday ? 0 : 1

  for (let offset = startOffset; offset < startOffset + plan.days; offset++) {
    checkins.push({
      id: `checkin-${plan.habitId}-${offset}`,
      habitId: plan.habitId,
      date: daysAgo(offset),
      createdAt: isoAt(offset, 22, 30),
    })
  }
}


export function ensureSeedData() {
  if (load('seeded', false)) return

  save('tasks', tasks)
  save('sessions', focusSessions)
  save('habits', habits)
  save('checkins', checkins)
  save('seeded', true)
}