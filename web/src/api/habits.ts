import { load,save } from './storage'
import type { Habit,CheckIn } from '@/types'

const delay = ( ms = 200 ) => new Promise<void>((resolve) => setTimeout(resolve, ms))

// 查找
export async function fetchHabits(): Promise<Habit[]> {
  await delay()
  return load<Habit[]>('habits',[])
}

export async function fetchCheckIns(): Promise<CheckIn[]> {
  await delay()
  return load<CheckIn[]>('checkins', [])
}

// 新增
export async function createHabit(habit: Habit): Promise<Habit> {
  await delay()
  const habits = load<Habit[]>('habits',[])
  const nextHabits = [...habits, habit]
  save('habits', nextHabits)
  return habit
}

export async function createCheckIn(checkin: CheckIn): Promise<CheckIn> {
  await delay()
  const checkins = load<CheckIn[]>('checkins', [])
  
  const exists = checkins.some(
    (item) => item.habitId === checkin.habitId && item.date === checkin.date,
  )

  if (exists) {
    throw new Error('这个习惯今天已经打过卡了')
  }

  const nextcheckins = [...checkins, checkin]
  save('checkins', nextcheckins)
  return checkin
}

// 修改
export async function updateHabit(id: string, patch: Partial<Habit>): Promise<Habit> {
  await delay()
  const habits = load<Habit[]>('habits',[])
  const index = habits.findIndex((habit) => habit.id === id)
  if (index === -1) {
    throw new Error('习惯还不存在')
  }
  const updateHabit = {...habits[index],...patch}
  const nextHabit = [...habits]
  nextHabit[index] = updateHabit
  save('habits',nextHabit)
  return updateHabit
} 

export async function updateCheckIn(id: string, patch: Partial<CheckIn>): Promise<CheckIn> {
  await delay()
  const checkins = load<CheckIn[]>('checkins', [])
  const index = checkins.findIndex((checkin) => checkin.id === id)
  if (index === -1) {
    throw new Error('打卡记录不存在')
  }
  const updateCheckin = { ...checkins[index], ...patch }
  const nextCheckins = [...checkins]
  nextCheckins[index] = updateCheckin
  save('checkins', nextCheckins)
  return updateCheckin
}

// 删除
export async function removeCheckIn(id: string): Promise<void> {
  await delay()
  const checkins = load<CheckIn[]>('checkins', [])
  const nextCheckins = checkins.filter((checkin) => checkin.id !== id)
  save('checkins', nextCheckins)
}

export async function removeHabit(id: string): Promise<void> {
  await delay()
  const habits = load<Habit[]>('habits', [])
  const nexthabits = habits.filter((habit) => habit.id !== id)
  const checkins = load<CheckIn[]>('checkins', [])
  const nextCheckins = checkins.filter((checkin) => checkin.habitId !== id) 
  save('checkins', nextCheckins)
  save('habits', nexthabits)
}

