import { useCallback, useEffect, useRef, useState } from 'react'
import { getBookingsForPeople } from '../api/mockApi'
import type { Booking } from '../api/types'

const REFRESH_MS = 10_000

type State = { status: 'idle' | 'loading' | 'error' | 'ready'; bookings: Booking[] }

/**
 * Loads bookings for people on a date. Each request gets an id; only the
 * latest id may write state, so a slow old response never replaces a newer one.
 * Refreshes every 10 s while the tab is visible.
 */
export function useAvailability(people: string[], date: string) {
  const [state, setState] = useState<State>({ status: 'idle', bookings: [] })
  const latest = useRef(0)
  const key = people.join(',')

  const load = useCallback((background = false) => {
    const id = ++latest.current
    const list = key ? key.split(',') : []
    if (list.length === 0) { setState({ status: 'idle', bookings: [] }); return }
    if (!background) setState({ status: 'loading', bookings: [] })
    getBookingsForPeople(list, date)
      .then((bookings) => { if (id === latest.current) setState({ status: 'ready', bookings }) })
      .catch(() => { if (id === latest.current && !background) setState({ status: 'error', bookings: [] }) })
  }, [key, date])

  useEffect(() => {
    load()
    let timer: ReturnType<typeof setInterval> | undefined
    const start = () => { if (!timer) timer = setInterval(() => load(true), REFRESH_MS) }
    const stop = () => { clearInterval(timer); timer = undefined }
    const onVisibility = () => { if (document.hidden) stop(); else { load(true); start() } }
    if (!document.hidden) start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => { stop(); document.removeEventListener('visibilitychange', onVisibility); latest.current++ }
  }, [load])

  // reload shows the loading state; refresh updates quietly and keeps the timeline (and focus) on screen.
  return { ...state, reload: () => load(), refresh: () => load(true) }
}
