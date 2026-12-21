import type { Booking } from '../api/types'
import { toMinutes } from '../lib/time'
import { validateBooking } from './validateBooking'

const existing: Booking[] = [
  { id: 'b1', roomId: 'r1', date: '2026-12-21', title: 'Standup', start: toMinutes('10:00'), end: toMinutes('11:00'), attendees: [] },
]
const draft = (start: string, end: string) => ({ title: 'Plan', start: toMinutes(start), end: toMinutes(end), attendees: ['a@x.io'] })

test('blocks 10:30–11:30 when 10:00–11:00 is booked, with a clear message', () => {
  expect(validateBooking(draft('10:30', '11:30'), existing).start).toBe('Overlaps "Standup" (10:00–11:00).')
})

test('allows back-to-back 11:00–12:00', () => {
  expect(validateBooking(draft('11:00', '12:00'), existing)).toEqual({})
})

test('blocks a booking that completely covers an existing one', () => {
  const inner = [{ ...existing[0], start: toMinutes('10:00'), end: toMinutes('10:30') }]
  expect(validateBooking(draft('09:00', '12:00'), inner).start).toMatch(/Overlaps/)
})

test('rejects over 4 hours, end before start, bad and duplicate emails', () => {
  expect(validateBooking(draft('09:00', '13:15'), []).end).toMatch(/4 hours/)
  expect(validateBooking(draft('12:00', '11:00'), []).end).toMatch(/after start/)
  expect(validateBooking({ ...draft('09:00', '10:00'), attendees: ['nope'] }, []).attendees).toMatch(/not a valid/)
  expect(validateBooking({ ...draft('09:00', '10:00'), attendees: ['a@x.io', 'A@x.io'] }, []).attendees).toMatch(/only once/)
})
