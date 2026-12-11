import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import BookingDialog from './BookingDialog.jsx'
import { createBooking } from '../services/bookingService.js'

vi.mock('../services/bookingService.js', () => ({
  createBooking: vi.fn(),
}))

describe('BookingDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    createBooking.mockResolvedValue({ booking: { _id: 'booking-1' } })
  })

  it('submits the selected ticket quantity and reports the completed booking', async () => {
    const user = userEvent.setup()
    const onBooked = vi.fn()
    render(
      <BookingDialog
        event={{
          _id: 'event-1',
          name: 'Golden Hour Sessions',
          availableSeats: 4,
          ticketPrice: 28,
        }}
        isOpen
        onBooked={onBooked}
        onClose={vi.fn()}
      />,
    )

    await user.clear(screen.getByLabelText('Number of tickets'))
    await user.type(screen.getByLabelText('Number of tickets'), '2')
    await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

    await waitFor(() => expect(createBooking).toHaveBeenCalledWith('event-1', 2))
    expect((await screen.findByRole('status')).textContent).toContain('Your tickets are booked.')
    expect(onBooked).toHaveBeenCalledOnce()
  })
})
