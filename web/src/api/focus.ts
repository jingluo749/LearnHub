import { load, save, remove } from './storage'
import type { FocusSession, TimerMode } from '@/types'

export interface TimerState {
  mode: TimerMode
  running: boolean
  endAt: number | null
  pauseLeft: number | null
  startedAt: number | null
  taskId: string | null
}

const delay = (ms = 200) => new Promise<void>((resolve) => setTimeout(resolve, ms))

// 查找
export async function fetchFocusSessions(): Promise<FocusSession[]> {
  await delay()
  return load<FocusSession[]>('sessions', [])
}

// 完成一次专注添加记录
export async function createFocusSession(session: FocusSession): Promise<FocusSession> {
  await delay()
  const sessions = load<FocusSession[]>('sessions', [])
  const nextSessions = [...sessions, session]
  save('sessions', nextSessions)
  return session
}

// 读取上次计时器状态
export function loadTimerState(): TimerState | null {
  return load<TimerState | null>('timer', null)
}

// 保存计时器状态
export function saveTimerState(state: TimerState): void {
  return save('timer', state)
}

// 删除计时器状态
export function clearTimerState(): void {
  return remove('timer')
}

