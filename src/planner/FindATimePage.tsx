import { useMemo, useState } from 'react'
import { bookForGroup, PEOPLE } from '../api/mockApi'
import { formatTime, todayLocal } from '../lib/time'
import { findFreeSlots, type Interval } from './freeSlots'
import { minRoomsNeeded } from './minRooms'
import { Timeline } from './Timeline'
import { useAvailability } from './useAvailability'

export default function FindATimePage() {
  const [date, setDate] = useState(todayLocal())
  const [duration, setDuration] = useState(30)
  const [people, setPeople] = useState<string[]>(PEOPLE.slice(0, 2))
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [booking, setBooking] = useState(false)
  const { status, bookings, reload, refresh } = useAvailability(people, date)

  // Memoised so changing D only reruns the cheap slot pass, not regrouping.
  const rows = useMemo(() => people.map((p) => ({
    person: p,
    busy: bookings.filter((b) => b.attendees.includes(p)).map((b) => ({ start: b.start, end: b.end })),
  })), [people, bookings])
  const allBusy = useMemo(() => rows.flatMap((r) => r.busy), [rows])
  // Unique bookings (a shared meeting appears once), not per-person rows.
  const roomsNeeded = useMemo(() => minRoomsNeeded(bookings), [bookings])
  const free = useMemo(() => findFreeSlots(allBusy, duration), [allBusy, duration])

  function toggle(p: string) {
    setPeople((list) => (list.includes(p) ? list.filter((x) => x !== p) : [...list, p]))
  }

  async function book(slot: Interval) {
    if (booking) return
    setBooking(true)
    setMessage(null)
    const start = slot.start
    try {
      const b = await bookForGroup({ title: 'Group meeting', date, start, end: start + duration, attendees: people })
      setMessage({ kind: 'ok', text: `Booked ${formatTime(b.start)}–${formatTime(b.end)} in room ${b.roomId}.` })
    } catch (err) {
      setMessage({ kind: 'error', text: `${err instanceof Error ? err.message : 'Booking failed.'} Free slots were recalculated.` })
    } finally {
      setBooking(false)
      refresh()
    }
  }

  return (
    <div>
      <h1>Find a Time</h1>
      <div className="row">
        <label>Date<input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>
        <label>Length (minutes)
          <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {[15, 30, 45, 60, 90, 120].map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
      </div>
      <fieldset className="people">
        <legend>Attendees</legend>
        {PEOPLE.map((p) => (
          <label key={p} className="check"><input type="checkbox" checked={people.includes(p)} onChange={() => toggle(p)} />{p}</label>
        ))}
      </fieldset>
      {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={message.kind === 'error' ? 'error' : 'ok'}>{message.text}</p>}
      <section aria-label="Availability">
        {status === 'idle' && <p>Choose at least one attendee.</p>}
        {status === 'loading' && <p role="status">Loading availability…</p>}
        {status === 'error' && <p role="alert" className="error">Could not load availability. <button onClick={reload}>Retry</button></p>}
        {status === 'ready' && <p>Rooms needed if no bookings share a room: <strong>{roomsNeeded}</strong></p>}
        {status === 'ready' && <Timeline rows={rows} free={free} onPick={book} />}
      </section>
    </div>
  )
}
