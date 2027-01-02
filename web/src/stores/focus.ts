import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import * as focusApi from '@/api/focus'
import type { TimerMode, FocusSession } from '@/types'
import { secondsLeft } from '@/utils/timer'
import type { TimerState } from '@/api/focus'

export const useFocusStore = defineStore('focus', () => {
  const list = ref<FocusSession[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)


  // 读取专注记录
  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      list.value = await focusApi.fetchFocusSessions()
    } catch {
      error.value = '专注记录加载失败'
    } finally {
      loading.value = false
    }
  }

  // 增加数据
  async function addSession(session: FocusSession) {
    error.value = null
    try {
      const created = await focusApi.createFocusSession(session)
      list.value.push(created)
    } catch {
      error.value = '新增专注记录失败'
    }
  }


  // 计时器状态
  const DURATIONS: Record<TimerMode, number> = {
    focus: 25 * 60,
    short_break: 5 * 60,
    long_break: 15 * 60,
  }

  const mode = ref<TimerMode>('focus')        //当前模式
  const running = ref(false)                  //是否正在运行 
  const endAt = ref<number | null>(null)      //结束时间
  const pauseLeft = ref<number | null>(null)  //暂停时剩余秒数
  const startedAt = ref<number | null>(null)  //本次开始时间
  const taskId = ref<string | null>(null)     //关联任务


  // 将数据都存进TimerState中
  function persist() {
    const state: TimerState = {
      mode: mode.value,
      running: running.value,
      endAt: endAt.value,
      pauseLeft: pauseLeft.value,
      startedAt: startedAt.value,
      taskId: taskId.value,
    }
    focusApi.saveTimerState(state)
  }

  const nowTick = ref(0)                      //用来给定时器刷新页面

  // 页面显示剩余秒数
  const left = computed(() => {
    nowTick.value
    if (!running.value || endAt.value === null) {
      return pauseLeft.value ?? DURATIONS[mode.value]
    }
    return secondsLeft(endAt.value, Date.now())
  })


  // 计时器动作
  let timerId: number | undefined

  // 启动和暂停
  function startTick() {
    stopTick()
    timerId = window.setInterval(() => {
      nowTick.value++
    }, 1000)
  }

  function stopTick() {
    if (timerId !== undefined) {
      clearInterval(timerId)
      timerId = undefined
    }
  }

  // 开始新计时
  function start(nextTick: TimerMode = 'focus', nextTickId: string | null = null) {
    if (running.value) return;

    const now = Date.now()

    stopTick()
    mode.value = nextTick
    endAt.value = now + DURATIONS[mode.value] * 1000
    pauseLeft.value = null
    startedAt.value = now
    taskId.value = nextTickId
    running.value = true

    persist()
    startTick()


  }

  //暂停
  function pause() {
    if (running.value && endAt.value) {
      stopTick()
      pauseLeft.value = secondsLeft(endAt.value, Date.now())
      endAt.value = null
      running.value = false
      persist()
    } else return
  }

  //继续
  function resume() {
    const now = Date.now()

    if (!running.value && pauseLeft.value !== null) {
      endAt.value = now + pauseLeft.value * 1000
      pauseLeft.value = null
      running.value = true
      persist()
      startTick()
    } else return
  }

  //放弃当前番茄
  function abort() {
    running.value = false
    endAt.value = null
    pauseLeft.value = null
    startedAt.value = null
    taskId.value = null
    focusApi.clearTimerState()
    stopTick()
  }

  //完成并写入记录
  async function finish() {
    if (!running.value) return
    const finishedAt = Date.now()

    const session: FocusSession = {
      id: crypto.randomUUID(),
      taskId: taskId.value,
      startTime: new Date(startedAt.value ?? finishedAt).toISOString(),
      endTime: new Date(finishedAt).toISOString(),
      minutes: Math.round(DURATIONS[mode.value] / 60),
      type: mode.value
    }

    running.value = false
    stopTick()
    endAt.value = null
    startedAt.value = null
    pauseLeft.value = null
    focusApi.clearTimerState()
    await addSession(session)
  }

  function restore() {
    const saved = focusApi.loadTimerState()
    if (!saved) return

    mode.value = saved.mode
    startedAt.value = saved.startedAt
    taskId.value = saved.taskId
    if (saved.running && saved.endAt !== null) {
      endAt.value = saved.endAt
      pauseLeft.value = null
      if (secondsLeft(saved.endAt, Date.now()) > 0) {
        running.value = true
        startTick()
      } else {
        running.value = false
        endAt.value = null
        startedAt.value = null
        focusApi.clearTimerState()
      }
      return
    }

    if ( saved.pauseLeft !== null) {
      pauseLeft.value = saved.pauseLeft
      running.value = false
      endAt.value = null
    } else {
      focusApi.clearTimerState()
    }
  }

  watch(left, (value) => {
    if (value === 0 && running.value) {
      void finish()
    }
  })

  function setMode(nextMode: TimerMode) {
    if (running.value || pauseLeft.value !== null) return

    mode.value = nextMode
    endAt.value = null
    pauseLeft.value = null
    startedAt.value = null
    taskId.value = null
    focusApi.clearTimerState()
  }

  return { list, loading, error, fetchAll, addSession, mode, running, endAt, pauseLeft, startedAt, taskId, nowTick, left, start, pause, resume, abort, finish, restore, DURATIONS, setMode, }
})