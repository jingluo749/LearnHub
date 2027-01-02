<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  left: number
  total: number
  endText: string
}>()

const timeText = computed (() => {
  const minutes = Math.floor(props.left / 60)
  const seconds = props.left % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

const RADIUS = 142
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const progress = computed (() => {
  if (props.total <= 0) return 0

  return Math.min(1, Math.max(0, props.left / props.total))
})

const dashOffset = computed (() => {
  return CIRCUMFERENCE * (1 - progress.value)
})
</script>

<template>
  <div class="ring">
    <svg class="ring-svg" viewBox="0 0 320 320" aria-hidden="true">
      <circle class="ring-track" cx="160" cy="160" r="142" />
      <circle class="ring-progress" cx="160" cy="160" r="142" 
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="dashOffset"/>
    </svg>

    <div class="ring-center">
      <strong>{{ timeText }}</strong>
      <span>{{ endText }}</span>
    </div>
  </div>
</template>

<style scoped>
.ring {
  position: relative;
  width: 320px;
  height: 320px;
  flex-shrink: 0;
}

.ring-svg {
  display: block;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.ring-track,
.ring-progress {
  fill: none;
  stroke-width: 12;
}

.ring-track {
  stroke: var(--line);
}

.ring-progress {
  stroke: var(--primary);
  stroke-linecap: round;
}

.ring-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.ring-center strong {
  color: var(--text);
  font-size: 72px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 1px;
}

.ring-center span {
  color: var(--text-3);
  font-size: 12px;
}
</style>
