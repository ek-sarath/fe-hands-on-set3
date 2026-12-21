import type { Minutes } from '../lib/time'

export interface Room { id: string; name: string; capacity: number }

export interface Booking {
  id: string
  roomId: string
  date: string // YYYY-MM-DD
  title: string
  start: Minutes
  end: Minutes
  attendees: string[]
}

export type NewBooking = Omit<Booking, 'id'>

export class ApiError extends Error {}
