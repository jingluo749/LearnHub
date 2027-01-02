
export function localDate(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}


// 废案
// export function calcStreak(checkedDates: Set<string>, today: string) {
//   const longDay = checkedDates.size
//   const yesterdayDate = new Date()
//   yesterdayDate.setDate(yesterdayDate.getDate() - 1)
//   const yesterday = localDate(yesterdayDate)
//   if (longDay === 0) {
//     checkedDates = checkedDates.add(today)
//     return checkedDates
//   } else if (longDay > 0 && checkedDates.has(today)) {
//     return checkedDates
//   } else if (longDay > 0 && checkedDates.has(yesterday)) {
//     checkedDates = checkedDates.add(today)
//     return checkedDates
//   } else {
//     checkedDates.clear()
//     return checkedDates
//   }
// }

export function shiftDays(dateStr: string, offset: number): string {
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + offset)
  return localDate(date)
}

export function calcStreak(checkedDates: Set<string>, today: string): number {
  let cursor = checkedDates.has(today) ? today : shiftDays(today, -1)
  let count = 0

  while (checkedDates.has(cursor)) {
    count++
    cursor = shiftDays(cursor, -1)
  }

  return count
}

export function calcLongestStreak(dates: string[]): number {
  if (dates.length === 0) return 0

  const sortedDates = [...new Set(dates)].sort()
  
  let longest = 1
  let current = 1

  for (let i = 1; i < sortedDates.length; i++) {
    if (shiftDays(sortedDates[i - 1], 1) === sortedDates[i]) {
      current += 1
    } else {
      current = 1
    }

    longest = Math.max(longest, current)
  }

  return longest
}