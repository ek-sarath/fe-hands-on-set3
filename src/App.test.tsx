import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

test('shows navigation to both questions', () => {
  render(<MemoryRouter><App /></MemoryRouter>)
  expect(screen.getByRole('link', { name: 'Room Booking' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Room Booking' })).toBeInTheDocument()
})
