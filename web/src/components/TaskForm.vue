<script setup lang="ts">
import { Plus, Timer } from '@lucide/vue'
import { computed, ref } from 'vue'
import type { Quadrant, TaskFormPayload } from '@/types'

const QUADRANT_OPTIONS: { value: Quadrant; label: string }[] = [
  { value: 'q1', label: '重要紧急' },
  { value: 'q2', label: '重要不紧急' },
  { value: 'q3', label: '紧急不重要' },
  { value: 'q4', label: '不重要不紧急' },
]

const quadrant = ref<Quadrant>('q2')

const quadrantLabel = computed(
  () => QUADRANT_OPTIONS.find((item) => item.value === quadrant.value)?.label ?? '',
)

const title = ref<string>('')

const POMODORO_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8]
const plannedPomodoros = ref(2)

const emit = defineEmits<{
  add: [payload: TaskFormPayload]
}>()

function handleSubmit() {
  const trimmedTitle = title.value.trim()

  if (!trimmedTitle) return

  emit('add', {
    title: trimmedTitle,
    quadrant: quadrant.value,
    plannedPomodoros: plannedPomodoros.value,
  })

  title.value = ''
}
</script>

<template>
  <form class="overall" @submit.prevent="handleSubmit">
    <div class="text">
      <Plus :size="14" aria-hidden="true" />
      <input type="text" v-model="title" placeholder="添加一个待办，按回车保存">
    </div>

    <div class="quadrant">
      <span class="quadrant-dot" :class="quadrant" aria-hidden="true"></span>
      <span>{{ quadrantLabel }}</span>

      <select v-model="quadrant" class="quadrant-select" aria-label="选择象限">
        <option v-for="item in QUADRANT_OPTIONS" :key="item.value" :value="item.value">
          {{ item.label }}
        </option>
      </select>
    </div>

    <div class="plan">
      <Timer :size="14" aria-hidden="true" />
      <span>预计 {{ plannedPomodoros }} 个</span>

      <select
        v-model.number="plannedPomodoros"
        class="plan-select"
        aria-label="选择预计番茄数" >
        <option v-for="n in POMODORO_OPTIONS" :key="n" :value="n">
          {{ n }} 个
        </option>
      </select>
    </div>

    <div class="finish">
      <button type="submit">添加</button>
    </div>
  </form>
</template>

<style scoped>
.overall {
  display: flex;
  align-items: center;
  gap: 12px;
  box-sizing: border-box;
  width: 100%;
  padding: 12px 14px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
}

.text {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  height: 38px;
  padding: 0 12px;
  background-color: var(--card-2);
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--text-3);
}

.text input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: 0;
  background-color: transparent;
  color: var(--text);
  font: inherit;
  font-size: 13px;
}

.text input::placeholder {
  color: var(--text-3);
}

.quadrant,
.plan {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  box-sizing: border-box;
  height: 38px;
  padding: 0 12px;
  background-color: var(--card-2);
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--text-2);
  font-size: 13px;
  white-space: nowrap;
}

.quadrant {
  position: relative;
  width: 160px;
}

.quadrant-dot {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--primary);
}

.quadrant-dot.q1 {
  background-color: var(--q1);
}

.quadrant-dot.q2 {
  background-color: var(--q2);
}

.quadrant-dot.q3 {
  background-color: var(--q3);
}

.quadrant-dot.q4 {
  background-color: var(--q4);
}

.quadrant-select,
.plan-select {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  opacity: 0;
  cursor: pointer;
}

.plan {
  position: relative;
  width: 130px;
}

.finish {
  flex-shrink: 0;
}

.finish button {
  height: 38px;
  min-width: 62px;
  padding: 0 16px;
  border: 0;
  border-radius: 8px;
  background-color: var(--button);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
</style>
