import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import * as api from '../api/mockApi'
import { BookingForm } from './BookingForm'

test('an attendee email typed but not added is validated on submit, not dropped', async () => {
  const create = vi.spyOn(api, 'createBooking')
  const user = userEvent.setup()
  render(<BookingForm roomId="r1" date="2026-12-21" existing={[]} onCreated={() => {}} />)
  await user.type(screen.getByLabelText('Title'), 'Plan')
  await user.type(screen.getByLabelText('Attendee email'), 'not-an-email')
  await user.click(screen.getByRole('button', { name: 'Book' }))
  expect(screen.getByText('"not-an-email" is not a valid email.')).toBeInTheDocument()
  expect(create).not.toHaveBeenCalled()
})
