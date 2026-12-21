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

export const PEOPLE: string[] = [
  'ana@example.com', 'ben@example.com', 'chen@example.com', 'dev@example.com', 'eva@example.com',
]

/** All bookings on a date that include any of the given people. */
export async function getBookingsForPeople(people: string[], date: string): Promise<Booking[]> {
  await delay()
  const wanted = new Set(people)
  return bookings
    .filter((b) => b.date === date && b.attendees.some((a) => wanted.has(a)))
    .map((b) => ({ ...b, attendees: [...b.attendees] }))
}

/** Books the smallest free room big enough for the group. Sometimes returns a conflict. */
export async function bookForGroup(input: Omit<NewBooking, 'roomId'>): Promise<Booking> {
  await delay()
  if (mockConfig.random() < 0.15) {
    // Simulate someone else grabbing the time: one attendee gets a booking there.
    bookings.push({ ...input, id: `b${nextId++}`, roomId: 'external', title: 'Booked elsewhere', attendees: [input.attendees[0]] })
    throw new ApiError('Conflict: someone booked this time meanwhile.')
  }
  const busyPerson = input.attendees.find((p) => bookings.some(
    (b) => b.date === input.date && b.attendees.includes(p) && overlaps(b.start, b.end, input.start, input.end)))
  if (busyPerson) throw new ApiError(`Conflict: ${busyPerson} is already booked at that time.`)
  const room = [...rooms]
    .sort((a, b) => a.capacity - b.capacity)
    .find((r) => r.capacity >= input.attendees.length &&
      !bookings.some((b) => b.roomId === r.id && b.date === input.date && overlaps(b.start, b.end, input.start, input.end)))
  if (!room) throw new ApiError('No room big enough is free at that time.')
  const created: Booking = { ...input, roomId: room.id, id: `b${nextId++}` }
  bookings.push(created)
  return { ...created }
}
