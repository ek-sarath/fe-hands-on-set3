import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import RoomBookingPage from './booking/RoomBookingPage'
import FindATimePage from './planner/FindATimePage'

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
          <Route path="/booking" element={<RoomBookingPage />} />
          <Route path="/find-a-time" element={<FindATimePage />} />
          <Route path="*" element={<Navigate to="/booking" replace />} />
        </Routes>
      </main>
    </div>
  )
}
