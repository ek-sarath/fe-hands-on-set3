import { DAY_END, DAY_START, type Minutes } from '../lib/time'

export interface Interval { start: Minutes; end: Minutes }

/**
 * Common free slots of at least `duration` minutes within [dayStart, dayEnd].
 * `busy` may be unsorted and may overlap (one person can be double-booked).
 * O(n log n) for the sort, then one pass.
 */
export function findFreeSlots(
  busy: readonly Interval[],
  duration: Minutes,
  dayStart: Minutes = DAY_START,
  dayEnd: Minutes = DAY_END,
): Interval[] {
  if (duration <= 0) return []
  const sorted = [...busy]
    .map((b) => ({ start: Math.max(b.start, dayStart), end: Math.min(b.end, dayEnd) }))
    .filter((b) => b.end > b.start)
    .sort((a, b) => a.start - b.start)

  const free: Interval[] = []
  let cursor = dayStart
  for (const b of sorted) {
    if (b.start - cursor >= duration) free.push({ start: cursor, end: b.start })
    cursor = Math.max(cursor, b.end)
  }
  if (dayEnd - cursor >= duration) free.push({ start: cursor, end: dayEnd })
  return free
}
