import { toMinutes as m } from '../lib/time'
import { minRoomsNeeded } from './minRooms'

const iv = (s: string, e: string) => ({ start: m(s), end: m(e) })

test('no bookings need no rooms', () => {
  expect(minRoomsNeeded([])).toBe(0)
})

test('back-to-back bookings share one room', () => {
  expect(minRoomsNeeded([iv('10:00', '11:00'), iv('11:00', '12:00')])).toBe(1)
})

test('overlapping and nested bookings need one room each at the peak', () => {
  expect(minRoomsNeeded([iv('09:00', '12:00'), iv('10:00', '11:00'), iv('10:30', '10:45'), iv('13:00', '14:00')])).toBe(3)
})
