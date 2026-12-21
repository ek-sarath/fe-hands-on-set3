import type { Interval } from './freeSlots'

/**
 * Minimum rooms so that no two overlapping bookings share a room.
 * Sweep: +1 at each start, -1 at each end; ends sort before starts at the
 * same minute, so back-to-back bookings can reuse a room. Returns the peak.
 */
export function minRoomsNeeded(bookings: readonly Interval[]): number {
  const events: [number, number][] = []
  for (const b of bookings) {
    if (b.end <= b.start) continue
    events.push([b.start, 1], [b.end, -1])
  }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  let open = 0
  let peak = 0
  for (const [, change] of events) {
    open += change
    peak = Math.max(peak, open)
  }
  return peak
}
