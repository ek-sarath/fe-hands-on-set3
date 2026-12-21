import { NavLink, Route, Routes } from 'react-router-dom'

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <strong>Rooms</strong>
        <nav aria-label="Main">
          <NavLink to="/booking">Room Booking</NavLink>
          <NavLink to="/find-a-time">Find a Time</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="*" element={<p>Pick a page above.</p>} />
        </Routes>
      </main>
    </div>
  )
}
