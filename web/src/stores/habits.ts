import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as habitApi from '@/api/habits'
import type { Habit, CheckIn } from '@/types'
import { calcStreak, localDate } from '@/utils/date'

// 先定义store和状态
export const useHabitStore = defineStore('habits',  () => {
  const list = ref<Habit[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const checkins = ref<CheckIn[]>([])

  async function fetchHabits() {
    loading.value = true
    error.value = null
    try{
      list.value = await habitApi.fetchHabits()
    } catch {
      error.value = '习惯加载失败'
    } finally {
      loading.value = false
    }
  }

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      list.value = await habitApi.fetchHabits()
      checkins.value = await habitApi.fetchCheckIns()
    } catch {
      error.value = '习惯获取失败'
    } finally {
      loading.value = false
    }
  }

  async function addHabit(name: string, icon: string) {
    error.value = null

    const trimmedName = name.trim()
    if (!trimmedName) {
      error.value = '习惯名称不能为空'
      return null
    }

    const habit: Habit = {
      id: crypto.randomUUID(),
      name: trimmedName,
      icon,
      createdAt: new Date().toISOString(),
    }
    try {
      await habitApi.createHabit(habit)
      list.value.push(habit)
      return habit
    } catch {
      error.value = '新增习惯失败'
      return null
    }
  }

  async function removeHabit(id: string) {
    error.value = null

    try {
      await habitApi.removeHabit(id)
      list.value = list.value.filter((habit) => habit.id !== id)
      checkins.value = checkins.value.filter((checkin) => checkin.habitId !== id)
    } catch {
      error.value = '删除习惯失败'
    }
  }

  async function toggleCheckIn(habitId: string) {
    error.value = null
    const today = localDate()

    const existing = checkins.value.find(
      (item) => item.habitId === habitId && item.date === today,
    )

    if (existing) {
      try {
        await habitApi.removeCheckIn(existing.id)
        checkins.value = checkins.value.filter((item) => item.id !== existing.id)
      } catch {
        error.value = '取消打卡失败'
      }
      return
    }

    const record: CheckIn = {
      id: crypto.randomUUID(),
      habitId,
      date: today,
      createdAt: new Date().toISOString(),
    }

    try {
      const created = await habitApi.createCheckIn(record)
      checkins.value.push(created)
    } catch {
      error.value = '打卡失败'
    }
  }

  const habitswithStats = computed(() => {
    const today = localDate()

    return list.value.map((habit) => {
      const checkedDates = new Set(
        checkins.value
        .filter((item) => item.habitId === habit.id)
        .map((item) => item.date),
      )
      return {
        ...habit,
        checkedToday: checkedDates.has(today),
        streakDays: calcStreak(checkedDates,today),
      }
    })
    .sort((a,b) => b.streakDays - a.streakDays)
  })


  return { list, loading, error, checkins, fetchHabits, addHabit, removeHabit, toggleCheckIn, fetchAll,habitswithStats}
})

