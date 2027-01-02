export type Quadrant = 'q1' | 'q2' | 'q3' | 'q4'
export type TaskFilter = 'all' | 'active' | 'done'
export type TimerMode = 'focus' | 'short_break' | 'long_break'


export interface FocusSession {
  id: string
  taskId: string | null
  startTime: string
  endTime: string
  minutes: number
  type: TimerMode
}

export interface Task {
  id: string
  done: boolean
  title: string
  plannedPomodoros: number
  quadrant: Quadrant
  dueDate?: string
  completedAt?: string
  order: number
  createdAt: string
}


export interface Habit {
  id: string
  name: string
  icon: string
  createdAt: string
}

export interface CheckIn {
  id: string
  habitId: string
  date: string
  createdAt: string
}

export interface TaskFormPayload {
  title: string
  quadrant: Quadrant
  plannedPomodoros: number
}