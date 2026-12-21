import type { Booking } from '../api/types'
import { DAY_END, DAY_START, formatTime, overlaps, type Minutes } from '../lib/time'

export interface BookingDraft {
  title: string
  start: Minutes
  end: Minutes
  attendees: string[]
}

export type BookingErrors = Partial<Record<'title' | 'start' | 'end' | 'attendees', string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_LENGTH: Minutes = 4 * 60

export function isValidEmail(email: string): boolean {
  return EMAIL.test(email)
}

/** Pure check of a draft against business rules and the room's existing bookings. */
export function validateBooking(draft: BookingDraft, existing: Booking[]): BookingErrors {
  const errors: BookingErrors = {}
  if (!draft.title.trim()) errors.title = 'Enter a title.'

  if (draft.start < DAY_START || draft.start > DAY_END) errors.start = 'Start must be between 09:00 and 18:00.'
  if (draft.end < DAY_START || draft.end > DAY_END) errors.end = 'End must be between 09:00 and 18:00.'
  else if (draft.end <= draft.start) errors.end = 'End must be after start.'
  else if (draft.end - draft.start > MAX_LENGTH) errors.end = 'A booking can be at most 4 hours.'

  if (!errors.start && !errors.end) {
    const clash = existing.find((b) => overlaps(draft.start, draft.end, b.start, b.end))
    if (clash) {
      errors.start = `Overlaps "${clash.title}" (${formatTime(clash.start)}–${formatTime(clash.end)}).`
    }
  }

  const lower = draft.attendees.map((a) => a.trim().toLowerCase())
  const invalid = lower.find((a) => !isValidEmail(a))
  if (invalid !== undefined) errors.attendees = `"${invalid}" is not a valid email.`
  else if (new Set(lower).size !== lower.length) errors.attendees = 'Each attendee can be added only once.'

  return errors
}
