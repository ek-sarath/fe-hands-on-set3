/** Minutes since midnight. 09:00 = 540. */
export type Minutes = number

export const DAY_START: Minutes = 9 * 60
export const DAY_END: Minutes = 18 * 60

export function toMinutes(hhmm: string): Minutes {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function formatTime(min: Minutes): string {
  const h = String(Math.floor(min / 60)).padStart(2, '0')
  const m = String(min % 60).padStart(2, '0')
  return `${h}:${m}`
}

/** Half-open ranges: back-to-back (10:00 end, 10:00 start) do not overlap. */
export function overlaps(aStart: Minutes, aEnd: Minutes, bStart: Minutes, bEnd: Minutes): boolean {
  return aStart < bEnd && bStart < aEnd
}

/** Local calendar date as YYYY-MM-DD (toISOString is UTC and can give the wrong day). */
export function todayLocal(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** 09:00, 09:15 ... 18:00 */
export const QUARTER_HOURS: string[] = Array.from(
  { length: (DAY_END - DAY_START) / 15 + 1 },
  (_, i) => formatTime(DAY_START + i * 15),
)
