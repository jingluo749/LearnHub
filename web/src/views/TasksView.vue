<script setup lang="ts">
import { onMounted, computed, ref, nextTick } from 'vue'
import { useTaskStore } from '@/stores/tasks';
import { useFocusStore } from '@/stores/focus';
import TaskCard from '@/components/TaskCard.vue'
import type { Quadrant, Task, TaskFormPayload } from '@/types';
import TaskForm from '@/components/TaskForm.vue';
import { localDate } from '@/utils/date';
import { Search } from '@lucide/vue';
import { VueDraggable } from 'vue-draggable-plus';



const taskStore = useTaskStore()
const focusStore = useFocusStore()
onMounted(() => {
  taskStore.fetchAll()
  focusStore.fetchAll()
})

const QUADRANTS = [
  { key: 'q1', title: '重要紧急', hint: '现在就做' },
  { key: 'q2', title: '重要不紧急', hint: '排进计划' },
  { key: 'q3', title: '紧急不重要', hint: '尽快处理完' },
  { key: 'q4', title: '不重要不紧急', hint: '有空再说' },
] as const

const taskCards = computed(() =>
  taskStore.list.map((task) => ({
    ...task,
    completedPomodoros: focusStore.list.filter(
      (session) => session.type === 'focus' && session.taskId === task.id,
    ).length,
  }))
)

type TaskWithStats = Task & {
  completedPomodoros: number
}

const tasksByQuadrant = computed(() => {
  const groups: Record<Quadrant, TaskWithStats[]> = {
    q1: [],
    q2: [],
    q3: [],
    q4: [],
  }

  for (const task of searchTasks.value) {
    groups[task.quadrant].push(task)
  }

  return groups
})

async function handleremove(id: string) {
  if (!window.confirm('确定删除这个任务吗？')) return
  await taskStore.removeTask(id)
}

async function handleAdd(payload: TaskFormPayload) {
  const task = await taskStore.addTask(
    payload.title,
    payload.quadrant,
    payload.plannedPomodoros,
    localDate(),
  )

  if (!task) {
    taskStore.error = '添加失败'
    return
  }
}

// 筛选框
type FilterMode = 'all' | 'today' | 'active' | 'done'

const filterMode = ref<FilterMode>('all')
const today = localDate()

const filteredTasks = computed(() => {
  if (filterMode.value === 'done') return taskCards.value.filter((task) => task.done)
  if (filterMode.value === 'active') return taskCards.value.filter((task) => !task.done)
  if (filterMode.value === 'today') return taskCards.value.filter((task) => localDate(new Date(task.createdAt)) === today)
  return taskCards.value
})

const filterTaskNumber = computed(() => {
  const allNumber = taskCards.value.length
  const doneNumber = taskCards.value.filter(t => t.done).length
  const activeNumber = taskCards.value.filter(t => !t.done).length
  const todayNumber = taskCards.value.filter(t => localDate(new Date(t.createdAt)) === today).length

  return { allNumber, doneNumber, activeNumber, todayNumber }
})

// 搜索框
const search = ref('')

const searchTasks = computed (() => {
  const kw = search.value.trim()
  
  if (!kw) return filteredTasks.value
  return filteredTasks.value.filter(t => t.title.toLowerCase().includes(kw.toLowerCase()))
})

// 拖拽功能

function makeColumn(quadrant: Quadrant) {
  return computed({
    get: () => tasksByQuadrant.value[quadrant],
    set: (items: TaskWithStats[]) => {
      items.forEach((item, index) => {
        const task = taskStore.list.find((t) => t.id === item.id)
        if (!task) return

        task.quadrant = quadrant
        task.order = index + 1
      })
    }
  })
}

const columns = QUADRANTS.map((quadrant) => ({
  ...quadrant,
  tasks: makeColumn(quadrant.key),
}))

const dragEnabled = computed(
  () => filterMode.value === 'all' && search.value.trim() === '',
)

async function onDragEnd() {
  await nextTick()
  await taskStore.endDrag()
}
</script>


<template>
  <!-- 顶部 -->
  <section class="top">
    <div class="topleft">
      <h2>待办</h2>
      <span>拖动卡片可以换象限；点“专注”会带着这个任务开始计时</span>
    </div>

    <div class="topright">
      <Search :size="16" aria-hidden="true" />
      <input type="text" placeholder="搜索待办" v-model="search">
    </div>

  </section>

  <!-- 添加框 -->
  <TaskForm @add="handleAdd" />

  <!-- 筛选 -->
  <div class="row">
    <button :class="{ on: filterMode === 'all' }"
      @click="filterMode = 'all'">全部{{ filterTaskNumber.allNumber }}</button>
    <button :class="{ on: filterMode === 'today' }"
      @click="filterMode = 'today'">今天{{ filterTaskNumber.todayNumber }}</button>
    <button :class="{ on: filterMode === 'active' }"
      @click="filterMode = 'active'">进行中{{ filterTaskNumber.activeNumber }}</button>
    <button :class="{ on: filterMode === 'done' }"
      @click="filterMode = 'done'">已完成{{ filterTaskNumber.doneNumber }}</button>
  </div>

  <!-- 四象限 -->
  <section class="fourcards">
    <div v-for="column in columns" :key="column.key" class="card">
      <div class="cardtop">
        <div class="topleft">
          <div class="yuanduan" :class="column.key"></div>
          <p>{{ column.title }}</p>
          <span>{{ column.hint }}</span>
        </div>

        <div class="topright">
          <p>{{ column.tasks.value.length }}</p>
        </div>
      </div>
      <VueDraggable
        class="task-list"
        v-model="column.tasks.value"
        item-key="id"
        group="tasks"
        handle=".grip"
        :disabled="!dragEnabled"
        @start="taskStore.startDrag"
        @end="onDragEnd">
        <TaskCard v-for="task in tasksByQuadrant[column.key]" :key="task.id" :task="task" @toggle="taskStore.toggleTask"
          @remove="handleremove" />
      </VueDraggable>
      <p v-if="taskStore.error" class="task-error">
        {{ taskStore.error }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.top .topleft {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-width: 0;
}

.top .topleft h2 {
  margin: 0;
  color: var(--text);
  font-size: 22px;
  font-weight: 700;
}

.top .topleft span {
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.4;
}

.top .topright {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  box-sizing: border-box;
  width: 220px;
  height: 36px;
  padding: 0 12px;
  background-color: var(--card-2);
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--text-3);
}

.top .topright svg {
  flex-shrink: 0;
}

.top .topright input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background-color: transparent;
  color: var(--text);
  font: inherit;
  font-size: 13px;
}

.top .topright input::placeholder {
  color: var(--text-3);
}

.row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
}

.row button {
  box-sizing: border-box;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 15px;
  background-color: transparent;
  color: var(--text-2);
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
}

.row button.on {
  color: var(--text);
  border-color: var(--primary);
  background-color: var(--primary-wash);
}

.fourcards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 16px;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-sizing: border-box;
  min-height: 220px;
  padding: 12px 14px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
}

.card:nth-child(-n + 2) {
  min-height: 308px;
}

.card:nth-child(n + 3) {
  min-height: 244px;
}

.card > :deep(div:not(.cardtop)) {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  width: 100%;
}

.cardtop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-shrink: 0;
}

.topleft {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.yuanduan {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.yuanduan.q1 {
  background-color: var(--q1);
}

.yuanduan.q2 {
  background-color: var(--q2);
}

.yuanduan.q3 {
  background-color: var(--q3);
}

.yuanduan.q4 {
  background-color: var(--q4);
}

.topleft p {
  margin: 0;
  color: var(--text);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.topleft span {
  color: var(--text-3);
  font-size: 12px;
  white-space: nowrap;
}

.topright {
  flex-shrink: 0;
}

.topright p {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  margin: 0;
  padding: 0 6px;
  border-radius: 6px;
  background-color: var(--card-2);
  color: var(--text-2);
  font-size: 12px;
}
</style>