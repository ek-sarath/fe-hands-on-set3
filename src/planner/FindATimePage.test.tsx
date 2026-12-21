import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import * as api from '../api/mockApi'
import type { Booking } from '../api/types'
import FindATimePage from './FindATimePage'

const bk = (attendee: string, start: number, end: number): Booking =>
  ({ id: `${attendee}${start}`, roomId: 'r1', date: '2026-12-21', title: 't', start, end, attendees: [attendee] })

test('a slow response for an old selection never replaces the newer one', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const resolvers: ((b: Booking[]) => void)[] = []
  vi.spyOn(api, 'getBookingsForPeople').mockImplementation(() => new Promise((r) => { resolvers.push(r) }))
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  render(<FindATimePage />)

  await user.click(screen.getByRole('checkbox', { name: 'chen@example.com' })) // second request
  // Newer request answers first: ana busy all morning.
  await act(async () => resolvers[1]([bk('ana@example.com', 540, 720)]))
  expect(screen.getByRole('option', { name: 'Free 12:00 to 18:00' })).toBeInTheDocument()
  // Old request answers late with a different day: must be ignored.
  await act(async () => resolvers[0]([]))
  expect(screen.queryByRole('option', { name: 'Free 09:00 to 18:00' })).not.toBeInTheDocument()
  expect(screen.getByRole('option', { name: 'Free 12:00 to 18:00' })).toBeInTheDocument()
  vi.useRealTimers()
})
