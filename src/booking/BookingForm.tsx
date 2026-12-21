import { useState, type FormEvent } from 'react'
import { createBooking } from '../api/mockApi'
import type { Booking } from '../api/types'
import { QUARTER_HOURS, toMinutes } from '../lib/time'
import { isValidEmail, validateBooking, type BookingErrors } from './validateBooking'

interface Props {
  roomId: string
  date: string
  existing: Booking[]
  onCreated: (b: Booking) => void
}

export function BookingForm({ roomId, date, existing, onCreated }: Props) {
  const [title, setTitle] = useState('')
  const [start, setStart] = useState('10:00')
  const [end, setEnd] = useState('10:30')
  const [attendees, setAttendees] = useState<string[]>([])
  const [emailInput, setEmailInput] = useState('')
  const [errors, setErrors] = useState<BookingErrors>({})
  const [apiError, setApiError] = useState('')
  const [saving, setSaving] = useState(false)

  function addAttendee() {
    const email = emailInput.trim().toLowerCase()
    if (!email) return
    if (!isValidEmail(email)) return setErrors({ ...errors, attendees: `"${email}" is not a valid email.` })
    if (attendees.includes(email)) return setErrors({ ...errors, attendees: 'Each attendee can be added only once.' })
    setAttendees([...attendees, email])
    setEmailInput('')
    setErrors({ ...errors, attendees: undefined })
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (saving) return // guard double submit
    // An email typed but not yet added still counts, so it is never dropped silently.
    const pending = emailInput.trim().toLowerCase()
    const allAttendees = pending ? [...attendees, pending] : attendees
    const draft = { title: title.trim(), start: toMinutes(start), end: toMinutes(end), attendees: allAttendees }
    const found = validateBooking(draft, existing)
    setErrors(found)
    setApiError('')
    if (Object.keys(found).length > 0) return
    setSaving(true)
    try {
      const created = await createBooking({ ...draft, roomId, date })
      onCreated(created)
      setTitle('')
      setAttendees([])
      setEmailInput('')
    } catch (err) {
      // Keep what the user typed; show why.
      setApiError(err instanceof Error ? err.message : 'Booking failed.')
    } finally {
      setSaving(false)
    }
  }

  const fieldError = (key: keyof BookingErrors) =>
    errors[key] ? <p id={`${key}-error`} className="error">{errors[key]}</p> : null

  return (
    <form className="booking-form" onSubmit={submit} noValidate aria-label="New booking">
      <h2>Book this room</h2>
      <label>Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={!!errors.title} aria-describedby="title-error" />
      </label>
      {fieldError('title')}
      <div className="row">
        <label>Start
          <select value={start} onChange={(e) => setStart(e.target.value)} aria-invalid={!!errors.start} aria-describedby="start-error">
            {QUARTER_HOURS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label>End
          <select value={end} onChange={(e) => setEnd(e.target.value)} aria-invalid={!!errors.end} aria-describedby="end-error">
            {QUARTER_HOURS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>
      {fieldError('start')}
      {fieldError('end')}
      <label>Attendee email
        <input type="email" value={emailInput} onChange={(e) => setEmailInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addAttendee() } }}
          aria-invalid={!!errors.attendees} aria-describedby="attendees-error" />
      </label>
      <button type="button" onClick={addAttendee}>Add attendee</button>
      {fieldError('attendees')}
      <ul className="chips" aria-label="Attendees">
        {attendees.map((a) => (
          <li key={a}>{a} <button type="button" aria-label={`Remove ${a}`} onClick={() => setAttendees(attendees.filter((x) => x !== a))}>×</button></li>
        ))}
      </ul>
      {apiError && <p role="alert" className="error">{apiError}</p>}
      <button className="primary" type="submit" disabled={saving}>{saving ? 'Booking…' : 'Book'}</button>
    </form>
  )
}
