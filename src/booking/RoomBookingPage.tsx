import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { cancelBooking, getBookings, getRooms } from '../api/mockApi'
import type { Booking, Room } from '../api/types'
import { formatTime, todayLocal } from '../lib/time'
import { BookingForm } from './BookingForm'

type Status = 'loading' | 'error' | 'ready'

export default function RoomBookingPage() {
  const [params, setParams] = useSearchParams()
  const [rooms, setRooms] = useState<Room[]>([])
  const roomId = params.get('room') ?? 'r1'
  const date = params.get('date') ?? todayLocal()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [status, setStatus] = useState<Status>('loading')
  const [cancelError, setCancelError] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => { getRooms().then(setRooms).catch(() => setStatus('error')) }, [])

  const load = useCallback(() => {
    let active = true
    setStatus('loading')
    getBookings(roomId, date)
      .then((b) => { if (active) { setBookings(b); setStatus('ready') } })
      .catch(() => { if (active) setStatus('error') })
    return () => { active = false } // ignore late replies for an old room/date
  }, [roomId, date])

  useEffect(load, [load])

  function update(key: 'room' | 'date', value: string) {
    const next = new URLSearchParams(params)
    next.set(key, value)
    setParams(next)
  }

  async function cancel(b: Booking) {
    if (!window.confirm(`Cancel "${b.title}" at ${formatTime(b.start)}?`)) return
    setCancelError('')
    setBookings((list) => list.filter((x) => x.id !== b.id)) // optimistic
    headingRef.current?.focus() // the focused Cancel button is gone; keep focus in the schedule
    try {
      await cancelBooking(b.id)
    } catch (err) {
      setBookings((list) => [...list, b].sort((x, y) => x.start - y.start))
      setCancelError(err instanceof Error ? err.message : 'Cancel failed.')
      headingRef.current?.focus()
    }
  }

  return (
    <div className="booking-page">
      <h1>Room Booking</h1>
      <div className="row">
        <label>Room
          <select value={roomId} onChange={(e) => update('room', e.target.value)}>
            {rooms.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.capacity})</option>)}
          </select>
        </label>
        <label>Date
          <input type="date" value={date} onChange={(e) => e.target.value && update('date', e.target.value)} />
        </label>
      </div>
      <div className="booking-layout">
        <section aria-labelledby="schedule-heading">
          <h2 id="schedule-heading" ref={headingRef} tabIndex={-1}>Schedule 09:00–18:00</h2>
          {cancelError && <p role="alert" className="error">{cancelError}</p>}
          {status === 'loading' && <p role="status">Loading bookings…</p>}
          {status === 'error' && <p role="alert" className="error">Could not load bookings. <button onClick={load}>Retry</button></p>}
          {status === 'ready' && bookings.length === 0 && <p>No bookings this day.</p>}
          {status === 'ready' && bookings.length > 0 && (
            <ul className="schedule">
              {bookings.map((b) => (
                <li key={b.id}>
                  <span className="time">{formatTime(b.start)}–{formatTime(b.end)}</span>
                  <span>{b.title}</span>
                  <button onClick={() => cancel(b)} aria-label={`Cancel ${b.title}`}>Cancel</button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <BookingForm key={`${roomId}-${date}`} roomId={roomId} date={date} existing={bookings}
          onCreated={(b) => setBookings((list) => [...list, b].sort((x, y) => x.start - y.start))} />
      </div>
    </div>
  )
}
