import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as taskApi from '@/api/tasks'
import type { Quadrant, Task } from '@/types'

// 定义store和状态
export const useTaskStore = defineStore('tasks', () => {
  const list = ref<Task[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 从API读取任务
  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      list.value = await taskApi.fetchTasks()
    } catch {
      error.value = '任务加载失败'
    } finally {
      loading.value = false
    }
  }

  // 新增任务
  async function addTask(
    title: string,
    quadrant: Quadrant,
    plannedPomodoros = 1,
    dueDate?: string
  ): Promise<Task | null> {
    error.value = null

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      error.value = '任务标题不能为空'
      return null
    }

    const task: Task = {
      id: crypto.randomUUID(),
      done: false,
      title: title.trim(),
      plannedPomodoros,
      quadrant,
      dueDate,
      order: list.value.length === 0 ? 1 : Math.max(...list.value.map((task) => task.order)) + 1,
      createdAt: new Date().toISOString(),
    }
    try {
      await taskApi.createTask(task)
      list.value.push(task)
      return task
    } catch {
      error.value = '新增任务失败'
      return null
    }
  }

  // 切换状态
  async function toggleTask(id: string) {
    error.value = null


    const nextTask = list.value.find((task) => task.id === id)
    if (!nextTask) {
      error.value = '任务不存在'
      return
    }

    const nextDone = !nextTask.done
    const completedAt = nextDone ? new Date().toISOString() : undefined

    try {
      await taskApi.updateTask(id, { done: nextDone, completedAt: completedAt })
      nextTask.done = nextDone
      nextTask.completedAt = completedAt
    } catch { error.value = '更新任务失败' }
  }

  // 删除任务
  async function removeTask(id: string) {
    error.value = null

    try {
      await taskApi.removeTask(id)
      list.value = list.value.filter((task) => task.id !== id)
    } catch {
      error.value = '删除任务失败'
    }
  }

  // 拖拽功能
  let dragSnapshot: Task[] | null = null
  
  function startDrag() {
    error.value = null
    dragSnapshot = JSON.parse(JSON.stringify(list.value)) as Task[]
  }

  async function endDrag() {
    if (!dragSnapshot) return

    const snapshot = dragSnapshot
    dragSnapshot = null

    try {
      await taskApi.saveTasks(list.value)
    } catch {
      list.value = snapshot
      error.value = '移动失败'
    }
  }

  return { list, loading, error, fetchAll, addTask, toggleTask, removeTask, startDrag, endDrag, }
})