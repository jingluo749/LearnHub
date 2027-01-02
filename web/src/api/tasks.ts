import { load, save } from './storage'
import type { Task } from '@/types'

const delay = ( ms = 200 ) => new Promise<void>((resolve) => setTimeout(resolve, ms))

// 查找
export async function fetchTasks(): Promise<Task[]> {
  await delay()
  return load<Task[]>('tasks', [])
}

// 新增
export async function createTask(task: Task): Promise<Task> {
  await delay()
  const tasks = load<Task[]>('tasks', [])
  const nextTasks = [...tasks, task]
  save('tasks', nextTasks)
  return task
}

// 修改
export async function updateTask(id: string, patch: Partial<Task>): Promise<Task> {
  await delay()
  const tasks = load<Task[]>('tasks', [])
  const index = tasks.findIndex((task) => task.id === id)
  if (index === -1) {
    throw new Error('任务还不存在')
  }
  const updateTask = { ...tasks[index], ...patch }
  const nextTasks = [...tasks]
  nextTasks[index] = updateTask
  save('tasks', nextTasks)
  return updateTask
} 

// 删除
export async function removeTask(id: string): Promise<void> {
  await delay()
  const tasks = load<Task[]>('tasks', [])
  const nextTasks = tasks.filter((task) => task.id !== id )
  save('tasks', nextTasks)
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  await delay()
  save('tasks', tasks)
}