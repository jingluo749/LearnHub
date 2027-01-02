<script setup lang="ts">
import RingTimer from '@/components/RingTimer.vue'
import { useFocusStore } from '@/stores/focus'
import { onMounted, computed, watch } from 'vue'
import { Pause, Square, Play } from '@lucide/vue'
import { useTaskStore } from '@/stores/tasks'
import type { TimerMode, Quadrant } from '@/types'
import { useRoute } from 'vue-router'
import { localDate } from '@/utils/date'

const focusStore = useFocusStore()
const taskStore = useTaskStore()
onMounted(() => {
  focusStore.fetchAll()
  taskStore.fetchAll()
  startFromQuery()
})

const endText = computed (() => {
  if (focusStore.running && focusStore.endAt !== null) {
    const end = new Date(focusStore.endAt)
    const hours = String(end.getHours()).padStart(2, '0')
    const minutes = String(end.getMinutes()).padStart(2, '0')

    return `预计 ${hours}:${minutes} 结束`
  }
  
  if (focusStore.pauseLeft !== null) return '已暂停'

  return '准备开始'
})

const MODES: {mode: TimerMode; label: string }[] = [
  {mode: 'focus', label: '专注 25'},
  { mode: 'short_break', label: '短休 5' },
  { mode: 'long_break', label: '长休 15' },
]

const modeLocked = computed(
  () => focusStore.running || focusStore.pauseLeft !== null
)

const primaryText = computed (() => {
  if (focusStore.running) return '暂停'
  if (focusStore.pauseLeft !== null) return '继续'
  return '开始'
})

function handlePrimary() {
  if (focusStore.running) {
    focusStore.pause()
    return
  }
  if (focusStore.pauseLeft !== null) {
    focusStore.resume()
    return
  }
  
  const taskId = focusStore.mode === 'focus' ? currentTask.value?.id ?? queryTaskId.value : null

  focusStore.start(focusStore.mode, taskId)
}

function handleAbort() {
  if (!window.confirm('确认放弃当前计时吗？')) return
  focusStore.abort()
}

const route = useRoute()

const queryTaskId = computed(() => {
  const id = route.query.taskId
  return typeof id === 'string' ? id : null
})

function startFromQuery() {
  if (!queryTaskId.value) return
  if (focusStore.running || focusStore.pauseLeft !== null) return

  focusStore.start('focus', queryTaskId.value)
}

watch(queryTaskId, () => {
  startFromQuery()
})

const currentTask = computed(
  () => taskStore.list.find((task) => task.id === focusStore.taskId) ?? null
)

const QUADRANT_LABELS: Record<Quadrant, string> = {
  q1: '重要紧急',
  q2: '重要不紧急',
  q3: '紧急不重要',
  q4: '不重要不紧急',
}

const completedPomodoros = computed (() => {
  if (!currentTask.value) return 0

  return focusStore.list.filter(
    (session) => 
      session.type === 'focus' && session.taskId === currentTask.value?.id,
  ).length
})

const todayFocusss = computed (() => {
  const today = localDate()

  return focusStore.list.filter((session) => localDate(new Date(session.startTime)) === today && session.type === 'focus')
})

const DAILY_GOAL_MINUTES = 100

const todayFocusMinutes = computed(() =>
  todayFocusss.value.reduce((sum, session) => sum + session.minutes, 0),
)

const DAILY_GOAL_POMODOROS = computed(() =>
  Math.round(DAILY_GOAL_MINUTES / (focusStore.DURATIONS.focus / 60)),
)

const todayFocusProgress = computed(() => {
  if (DAILY_GOAL_MINUTES <= 0) return 0

  return Math.min(
    100,
    Math.round((todayFocusMinutes.value / DAILY_GOAL_MINUTES) * 100),
  )
})

const remainingPomodoros = computed(() =>
  Math.max(DAILY_GOAL_POMODOROS.value - todayFocusss.value.length, 0),
)

const focusGoalText = computed(() => {
  if (remainingPomodoros.value === 0) return '今日已达标'

  return `再完成 ${remainingPomodoros.value} 个番茄就达标`
})

function getTime(time: string) {
  const nexttime = new Date(time)
  const hours = String(nexttime.getHours()).padStart(2, '0')
  const minutes = String(nexttime.getMinutes()).padStart(2, '0')

  return `${hours}:${minutes}`
}

const todaySession = computed (() =>
  [...todayFocusss.value]
    .sort(
      (a, b) =>
        new Date(b.endTime).getTime() - new Date(a.endTime).getTime(),
    ).map((session) => ({
    ...session,
    startedTime: getTime(session.startTime),
    endedTime: getTime(session.endTime),
    title: taskStore.list.find((task) => task.id === session.taskId)?.title ?? '自由专注'
  })
  )
)


</script>

<template>
  <!-- 头部 -->
  <div class="top">
    <h2>专注</h2>
    <span>切到别的标签页或刷新页面，计时都不会乱</span>
  </div>

  <!-- 内容区 -->
  <section class="focus-content">
    <!-- 左侧时钟 -->
    <div class="bodyleft">
      <div class="bodytop">
        <button 
          v-for="item in MODES" 
          type="button" 
          class="mode-tab" 
          :class="{ active: focusStore.mode === item.mode}"
          :disabled="modeLocked"
          @click="focusStore.setMode(item.mode)">
        {{ item.label }}</button>
      </div>

      <RingTimer 
        :left="focusStore.left"
        :total="focusStore.DURATIONS[focusStore.mode]"
        :end-text="endText"/>

      <div class="body-content">
        <div class="bodycenter">
          <span>正在做</span>
          <p>{{ currentTask?.title ?? '自由专注'}}</p>
          <div class="content" v-if="currentTask">
            <span class="quadrant">
              <span class="dot" :class="currentTask.quadrant"></span>{{ QUADRANT_LABELS[currentTask.quadrant] }}
            </span>
            <span>第 {{ completedPomodoros + 1 }} 个番茄，预计 {{ currentTask?.plannedPomodoros }} 个</span>
          </div>
        </div>

        <div class="bodybottom">
          <button type="button" class="pause-btn" @click="handlePrimary">
            <component :is="focusStore.running ? Pause : Play" :size="16" aria-hidden="true" />
            <span>{{ primaryText }}</span>
          </button>
          <button type="button" class="abort-btn" @click="handleAbort" v-if="focusStore.running || focusStore.pauseLeft !== null">
            <Square :size="14" aria-hidden="true" />
            <span>放弃这个番茄</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 右侧数据 -->
    <div class="bodyright">
      <!-- 今日专注时长 -->
      <div class="todayfocus">
        <h2>今天</h2>
        <div class="focus-body">
          <div class="focus-body-left">
            <span>{{ todayFocusMinutes }}</span>
            <span>/ {{ DAILY_GOAL_MINUTES }} 分钟</span>
          </div>

          <div class="focus-body-right">
            {{ focusGoalText }}
          </div>

          <div class="progress">
            <span
              class="progress-fill"
              :style="{ width: `${todayFocusProgress}%` }"
            ></span>
          </div>
        </div>
      </div>

      <!-- 今日专注记录 -->
      <div class="focussession">
        <div class="sess-top">
          <span>今日的记录</span>
          <span>{{ todaySession.length }} 个番茄</span>
        </div>

        <div class="sess-list">
          <div class="sess-body" v-for="session in todaySession" :key="session.id">
            <div class="sess-body-left">
              <span>{{ session.startedTime }}-{{ session.endedTime }}</span>
              <span>{{ session.title }}</span>
            </div>
            <div class="sess-body-right">
              <span>{{ session.minutes }} 分钟</span>
            </div>
          </div>
          <p v-if="todaySession.length === 0" class="empty">
            今天还没有专注记录
          </p>
        </div>
      </div>

      <!-- 设置 -->
      <div class="set">
        <div class="set-top">
          <h2>设置</h2>
          <span class="set-note">功能未完善</span>
        </div>

        <div class="set-body">
          <div class="set-body-left">
            <span>结束提醒</span>
            <span>声音和浏览器通知</span>
          </div>
          <div class="set-body-right">
            <button type="button" class="switch off" aria-label="结束提醒"></button>
          </div>
        </div>

        <div class="set-body">
          <div class="set-body-left">
            <span>自动开始休息</span>
            <span>专注结束后直接进入短休</span>
          </div>
          <div class="set-body-right">
            <button type="button" class="switch off" aria-label="自动开始休息"></button>
          </div>
        </div>

        <div class="set-body">
          <div class="set-body-left">
            <span>每 4 个番茄后长休</span>
            <span>长休 15 分钟</span>
          </div>
          <div class="set-body-right">
            <button type="button" class="switch off" aria-label="每 4 个番茄后长休"></button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.top {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  margin-bottom: 16px;
}

.top h2 {
  margin: 0;
  color: var(--text);
  font-size: 22px;
  font-weight: 700;
}

.top span {
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.4;
}

.focus-content {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 16px;
  align-items: start;
}

.bodyleft {
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  min-height: 650px;
  padding: 24px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
}

.bodytop {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background-color: var(--card-2);
  border-radius: 10px;
  margin-bottom: 50px;
}

.mode-tab {
  padding: 7px 22px;
  border: 0;
  border-radius: 8px;
  background-color: transparent;
  color: var(--text-2);
  font-size: 14px;
  line-height: 1.2;
  cursor: pointer;
}

.mode-tab.active {
  background-color: var(--button);
  color: #fff;
}

.mode-tab:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.body-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  width: 100%;
}

.bodycenter {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 100px;
  text-align: center;
}

.bodycenter > span {
  color: var(--text-3);
  font-size: 12px;
}

.bodycenter > p {
  margin: 4px 0 8px;
  color: var(--text);
  font-size: 18px;
  font-weight: 600;
}

.content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--text-3);
  font-size: 12px;
}

.quadrant {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 22px;
  padding: 0 8px;
  background-color: var(--card-2);
  border: 1px solid var(--line);
  border-radius: 6px;
  color: var(--text-2);
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.q1 {
  background-color: var(--q1);
}

.q2 {
  background-color: var(--q2);
}

.q3 {
  background-color: var(--q3);
}

.q4 {
  background-color: var(--q4);
}

.bodybottom {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding-top: 24px;
}

.bodybottom button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 46px;
  padding: 0 24px;
  border-radius: 10px;
  font-size: 15px;
  cursor: pointer;
}

.pause-btn {
  border: 0;
  background-color: var(--button);
  color: #fff;
  font-weight: 600;
}

.abort-btn {
  border: 1px solid var(--line);
  background-color: transparent;
  color: var(--text);
}

.bodyright {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.todayfocus,
.focussession,
.set {
  box-sizing: border-box;
  padding: 16px 18px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
}

.todayfocus h2 {
  margin: 0 0 10px;
  color: var(--text);
  font-size: 15px;
  font-weight: 600;
}

.focus-body {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
}

.focus-body-left {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.focus-body-left span:first-child {
  color: var(--text);
  font-size: 26px;
  font-weight: 700;
  line-height: 1;
}

.focus-body-left span:last-child {
  color: var(--text-2);
  font-size: 13px;
}

.focus-body-right {
  margin-left: auto;
  color: var(--text-3);
  font-size: 12px;
}

.progress {
  flex-basis: 100%;
  height: 6px;
  margin-top: 8px;
  overflow: hidden;
  background-color: var(--card-2);
  border-radius: 3px;
}

.progress-fill {
  display: block;
  width: 75%;
  height: 100%;
  background-color: var(--primary);
  border-radius: 3px;
}

.empty {
  margin: 16px 0 0;
  color: var(--text-3);
  font-size: 12px;
  text-align: center;
}

.sess-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  color: var(--text);
  font-size: 15px;
  font-weight: 600;
}

.sess-top span:last-child {
  color: var(--text-2);
  font-size: 12px;
  font-weight: 400;
}

.sess-list {
  max-height: 208px;
  overflow-y: auto;
}

.sess-list::-webkit-scrollbar {
  width: 6px;
}

.sess-list::-webkit-scrollbar-thumb {
  background-color: var(--line);
  border-radius: 3px;
}

.sess-list::-webkit-scrollbar-track {
  background-color: transparent;
}

.sess-list {
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
}

.sess-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-sizing: border-box;
  height: 52px;
  padding: 0;
  border-top: 1px solid var(--line);
}

.sess-body-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  min-width: 0;
}

.sess-body-left span:first-child {
  flex-shrink: 0;
  color: var(--text-3);
  font-size: 12px;
}

.sess-body-left span:last-child {
  overflow: hidden;
  color: var(--text);
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sess-body-right {
  flex-shrink: 0;
}

.sess-body-right span {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 8px;
  background-color: var(--card-2);
  border-radius: 6px;
  color: var(--text-2);
  font-size: 12px;
}

.set-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.set-top h2 {
  margin: 0;
  color: var(--text);
  font-size: 15px;
  font-weight: 600;
}

.set-note {
  color: var(--text-3);
  font-size: 12px;
}

.set-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-sizing: border-box;
  height: 68px;
  padding: 0;
}

.set-top + .set-body {
  height: 68px;
}

.set-body + .set-body {
  border-top: 1px solid var(--line);
}

.set-body-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.set-body-left span:first-child {
  color: var(--text);
  font-size: 13px;
}

.set-body-left span:last-child {
  color: var(--text-3);
  font-size: 12px;
}

.switch {
  position: relative;
  flex-shrink: 0;
  width: 40px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background-color: var(--button);
  cursor: pointer;
}

.switch::after {
  content: '';
  position: absolute;
  top: 3px;
  right: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: #fff;
}

.switch.off {
  background-color: var(--line);
}

.switch.off::after {
  right: auto;
  left: 3px;
}

@media (max-width: 1100px) {
  .focus-content {
    grid-template-columns: 1fr;
  }

  .bodyleft {
    min-height: 600px;
  }
}
</style>
