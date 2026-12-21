import { overlaps } from '../lib/time'
import { ApiError, type Booking, type NewBooking, type Room } from './types'

/** Swappable so tests can make delays and failures predictable. */
export const mockConfig = {
  random: Math.random,
  minDelay: 300,
  maxDelay: 800,
}

const rooms: Room[] = [
  { id: 'r1', name: 'Huddle', capacity: 4 },
  { id: 'r2', name: 'Boardroom', capacity: 12 },
  { id: 'r3', name: 'Hall', capacity: 40 },
]

let bookings: Booking[] = []
let nextId = 1

export function resetMockData(seed: Booking[] = []): void {
  bookings = seed.map((b) => ({ ...b }))
  nextId = seed.length + 1
}

function delay(): Promise<void> {
  const ms = mockConfig.minDelay + mockConfig.random() * (mockConfig.maxDelay - mockConfig.minDelay)
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function getRooms(): Promise<Room[]> {
  await delay()
  return rooms.map((r) => ({ ...r }))
}

export async function getBookings(roomId: string, date: string): Promise<Booking[]> {
  await delay()
  return bookings
    .filter((b) => b.roomId === roomId && b.date === date)
    .sort((a, b) => a.start - b.start)
    .map((b) => ({ ...b, attendees: [...b.attendees] }))
}

export async function createBooking(input: NewBooking): Promise<Booking> {
  await delay()
  if (mockConfig.random() < 0.1) throw new ApiError('The booking service is unavailable. Please try again.')
  const clash = bookings.some(
    (b) => b.roomId === input.roomId && b.date === input.date && overlaps(b.start, b.end, input.start, input.end),
  )
  if (clash) throw new ApiError('Someone else booked this room for an overlapping time.')
  const created: Booking = { ...input, id: `b${nextId++}` }
  bookings.push(created)
  return { ...created }
}

export async function cancelBooking(id: string): Promise<void> {
  await delay()
  if (mockConfig.random() < 0.1) throw new ApiError('Could not cancel the booking. It has been restored.')
  bookings = bookings.filter((b) => b.id !== id)
}

// A little demo data for today so the page isn't empty.
const today = new Date()
const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
resetMockData([
  { id: 'b1', roomId: 'r1', date: iso, title: 'Standup', start: 600, end: 660, attendees: ['ana@example.com', 'ben@example.com'] },
  { id: 'b2', roomId: 'r1', date: iso, title: 'Design review', start: 840, end: 900, attendees: ['ana@example.com'] },
])
