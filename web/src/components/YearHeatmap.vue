<script setup lang="ts">
import { computed } from 'vue'
import type { CheckIn } from '@/types'
import { localDate, shiftDays } from '@/utils/date'

const props = defineProps<{
  checkins: CheckIn[]
}>()

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']
const WEEK_COUNT = 53
const DAYS_IN_RANGE = 365
const LEVELS = [0, 1, 2, 3, 4]

const countByDate = computed(() => {
  const counts = new Map<string, number>()
  const seen = new Set<string>()

  for (const checkin of props.checkins) {
    const key = `${checkin.habitId}:${checkin.date}`

    if (seen.has(key)) continue
    seen.add(key)

    counts.set(checkin.date, (counts.get(checkin.date) ?? 0) + 1)
  }

  return counts
})

function getMonday(date: string) {
  const weekday = new Date(`${date}T00:00:00`).getDay()
  const offset = (weekday + 6) % 7

  return shiftDays(date, -offset)
}

const range = computed(() => {
  const today = localDate()
  const rangeStart = shiftDays(today, -(DAYS_IN_RANGE - 1))
  const gridStart = getMonday(rangeStart)

  const cells = Array.from({ length: WEEK_COUNT * 7 }, (_, index) => {
    const date = shiftDays(gridStart, index)
    const inRange = date >= rangeStart && date <= today
    const count = inRange
      ? Math.min(countByDate.value.get(date) ?? 0, LEVELS.length - 1)
      : 0

    return {
      date,
      count,
      inRange,
      isToday: date === today,
    }
  })

  return { today, rangeStart, gridStart, cells }
})

const monthLabels = computed(() => {
  const labels: { label: string; column: number }[] = []
  let lastMonth = ''

  for (let week = 0; week < WEEK_COUNT; week++) {
    const date = range.value.cells[week * 7]?.date

    if (!date) continue
    if (date < range.value.rangeStart || date > range.value.today) continue

    const month = date.slice(0, 7)

    if (month !== lastMonth) {
      labels.push({
        label: `${Number(date.slice(5, 7))}月`,
        column: week + 1,
      })
      lastMonth = month
    }
  }

  return labels
})
</script>

<template>
  <section class="yearheatmap">
    <header class="heatmap-header">
      <h2>近一年</h2>

      <div class="legend">
        <span>当天完成</span>

        <span v-for="level in LEVELS" :key="level" class="legend-item">
          <span class="legend-cell" :class="`level-${level}`"></span>
          {{ level }}
        </span>

        <span>个</span>
      </div>
    </header>

    <div class="heatmap-scroll">
      <div class="month-row">
        <div class="weekday-spacer"></div>

        <div class="month-labels">
          <span v-for="month in monthLabels" :key="month.column" class="month-label"
            :style="{ gridColumn: month.column }">
            {{ month.label }}
          </span>
        </div>
      </div>

      <div class="heatmap-body">
        <div class="weekday-labels" aria-hidden="true">
          <span v-for="(label, index) in WEEKDAY_LABELS" :key="label">
            {{ index % 2 === 0 ? `周${label}` : '' }}
          </span>
        </div>

        <div class="heatmap-grid">
          <span v-for="cell in range.cells" :key="cell.date" class="heatmap-cell" :class="[
            `level-${cell.count}`,
            { outside: !cell.inRange, today: cell.isToday },
          ]" :title="cell.inRange
            ? `${cell.date} 完成 ${cell.count} 个习惯`
            : undefined"></span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.yearheatmap {
  box-sizing: border-box;
  margin-top: 16px;
  padding: 16px 18px;
  background-color: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
}

.heatmap-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.heatmap-header h2 {
  margin: 0;
  color: var(--text);
  font-size: 15px;
  font-weight: 600;
}

.legend {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-3);
  font-size: 11px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.legend-cell {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 4px;
  background-color: var(--card-2);
}

.heatmap-scroll {
  overflow-x: auto;
  padding-bottom: 4px;
}

.month-row {
  display: flex;
}

.weekday-spacer {
  flex-shrink: 0;
  width: 40px;
}

.month-labels {
  display: grid;
  grid-template-columns: repeat(53, 16px);
  gap: 4px;
  width: 1056px;
  height: 18px;
}

.month-label {
  color: var(--text-3);
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}

.heatmap-body {
  display: flex;
  align-items: flex-start;
}

.weekday-labels {
  display: grid;
  grid-template-rows: repeat(7, 16px);
  gap: 4px;
  flex-shrink: 0;
  box-sizing: border-box;
  width: 40px;
  padding-right: 8px;
  color: var(--text-3);
  font-size: 11px;
  line-height: 16px;
  text-align: right;
}

.heatmap-grid {
  display: grid;
  grid-template-rows: repeat(7, 16px);
  grid-auto-flow: column;
  grid-auto-columns: 16px;
  gap: 4px;
  width: 1056px;
}

.heatmap-cell {
  display: block;
  width: 16px;
  height: 16px;
  background-color: var(--card-2);
  border-radius: 4px;
}

.heatmap-cell.outside {
  visibility: hidden;
}

.heatmap-cell.today {
  outline: 1px solid var(--text);
  outline-offset: 1px;
}

.level-0 {
  background-color: var(--card-2);
}

.level-1 {
  background-color: #1b4567;
}

.level-2 {
  background-color: #286fa5;
}

.level-3 {
  background-color: #4a9bd0;
}

.level-4 {
  background-color: #9bd4f5;
}
</style>