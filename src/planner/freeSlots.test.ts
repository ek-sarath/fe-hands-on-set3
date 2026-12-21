import { toMinutes as m } from '../lib/time'
import { findFreeSlots } from './freeSlots'

const iv = (s: string, e: string) => ({ start: m(s), end: m(e) })

test('acceptance example: A and B with D = 30', () => {
  const busy = [iv('10:00', '11:00'), iv('09:30', '10:30'), iv('13:00', '14:00'), iv('13:15', '13:45')]
  expect(findFreeSlots(busy, 30)).toEqual([iv('09:00', '09:30'), iv('11:00', '13:00'), iv('14:00', '18:00')])
})

test('empty day is one slot for the whole day', () => {
  expect(findFreeSlots([], 60)).toEqual([iv('09:00', '18:00')])
})

test('fully booked day has no slots', () => {
  expect(findFreeSlots([iv('08:00', '12:00'), iv('12:00', '19:00')], 15)).toEqual([])
})

test('one booking inside another is treated as the outer one', () => {
  expect(findFreeSlots([iv('10:00', '12:00'), iv('10:30', '11:00')], 60)).toEqual([iv('09:00', '10:00'), iv('12:00', '18:00')])
})

test('unsorted bookings give the same result as sorted', () => {
  const a = [iv('15:00', '16:00'), iv('09:00', '10:00'), iv('12:00', '13:00')]
  expect(findFreeSlots(a, 30)).toEqual([iv('10:00', '12:00'), iv('13:00', '15:00'), iv('16:00', '18:00')])
})

test('a gap exactly equal to D is included, one minute shorter is not', () => {
  const busy = [iv('09:00', '10:00'), iv('10:45', '18:00')]
  expect(findFreeSlots(busy, 45)).toEqual([iv('10:00', '10:45')])
  expect(findFreeSlots(busy, 46)).toEqual([])
})
