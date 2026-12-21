import { useState, type KeyboardEvent } from 'react'
import { DAY_END, DAY_START, formatTime } from '../lib/time'
import type { Interval } from './freeSlots'

const SPAN = DAY_END - DAY_START
const pos = (i: Interval) => ({ left: `${((i.start - DAY_START) / SPAN) * 100}%`, width: `${((i.end - i.start) / SPAN) * 100}%` })

interface Props {
  rows: { person: string; busy: Interval[] }[]
  free: Interval[]
  onPick: (slot: Interval) => void
}

export function Timeline({ rows, free, onPick }: Props) {
  const [active, setActive] = useState(0)
  const current = Math.min(active, free.length - 1)

  function onKey(e: KeyboardEvent) {
    if (free.length === 0) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setActive((current + 1) % free.length) }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setActive((current - 1 + free.length) % free.length) }
    if (e.key === 'Enter') { e.preventDefault(); onPick(free[current]) }
  }

  const label = (s: Interval) => `Free ${formatTime(s.start)} to ${formatTime(s.end)}`

  return (
    <div className="timeline">
      <div className="tl-row tl-hours" aria-hidden="true">
        <span className="tl-name" />
        <div className="tl-track">{[9, 12, 15, 18].map((h) => <span key={h} style={{ left: `${((h * 60 - DAY_START) / SPAN) * 100}%` }}>{h}:00</span>)}</div>
      </div>
      {rows.map((r) => (
        <div className="tl-row" key={r.person}>
          <span className="tl-name">{r.person.split('@')[0]}</span>
          <div className="tl-track">
            {r.busy.map((b, i) => <span key={i} className="tl-busy" style={pos(b)} title={`Busy ${formatTime(b.start)}–${formatTime(b.end)}`} />)}
          </div>
        </div>
      ))}
      <div className="tl-row tl-free-row">
        <span className="tl-name">All free</span>
        <div className="tl-track" role="listbox" aria-label="Common free slots. Arrow keys to move, Enter to book."
          tabIndex={0} onKeyDown={onKey} aria-activedescendant={free.length ? `slot-${current}` : undefined}>
          {free.map((s, i) => (
            <span key={s.start} id={`slot-${i}`} role="option" aria-selected={i === current} aria-label={label(s)}
              className={`tl-free${i === current ? ' active' : ''}`} style={pos(s)} onClick={() => onPick(s)} />
          ))}
        </div>
      </div>
      {free.length === 0 ? <p>No common free time of that length.</p> :
        <p className="slot-list">{free.map(label).join(' · ')}</p>}
    </div>
  )
}
