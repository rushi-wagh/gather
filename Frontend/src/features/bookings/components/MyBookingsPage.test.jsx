import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MyBookingsPage from './MyBookingsPage.jsx'
import { cancelBooking, getMyBookings } from '../services/bookingService.js'

vi.mock('../services/bookingService.js', () => ({
  cancelBooking: vi.fn(),
  getMyBookings: vi.fn(),
}))

const event = {
  _id: 'event-1',
  name: 'Golden Hour Sessions',
  category: 'Live music',
  venue: 'Oakland',
  startsAt: new Date(Date.now() + 60_000).toISOString(),
}

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getMyBookings.mockResolvedValue([
      {
        _id: 'booking-1',
        eventId: event,
        tickets: 2,
        totalPrice: 56,
        status: 'confirmed',
        bookedAt: new Date().toISOString(),
      },
    ])
    cancelBooking.mockResolvedValue({ _id: 'booking-1', status: 'cancelled' })
  })

  it('loads booking details and allows cancelling an eligible booking', async () => {
    const user = userEvent.setup()
    render(<MyBookingsPage user={{ _id: 'user-1' }} onOpenAuth={vi.fn()} />)

    expect(await screen.findByText('Golden Hour Sessions')).toBeTruthy()
    expect(screen.getByText((_, element) => (
      element.tagName === 'P' && element.textContent.includes('2 tickets')
    ))).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Cancel booking' }))

    await waitFor(() => expect(cancelBooking).toHaveBeenCalledWith('booking-1'))
    expect(await screen.findByText('Cancelled')).toBeTruthy()
  })

  it('asks signed-out visitors to sign in without requesting bookings', async () => {
    const user = userEvent.setup()
    const onOpenAuth = vi.fn()
    render(<MyBookingsPage onOpenAuth={onOpenAuth} />)

    await user.click(screen.getByRole('button', { name: 'Sign in to view bookings' }))

    expect(onOpenAuth).toHaveBeenCalledOnce()
    expect(getMyBookings).not.toHaveBeenCalled()
  })

  it('does not offer cancellation after an event starts', async () => {
    getMyBookings.mockResolvedValueOnce([{
      _id: 'booking-2',
      eventId: { ...event, startsAt: new Date(Date.now() - 60_000).toISOString() },
      tickets: 1,
      totalPrice: 28,
      status: 'confirmed',
      bookedAt: new Date().toISOString(),
    }])
    render(<MyBookingsPage user={{ _id: 'user-1' }} onOpenAuth={vi.fn()} />)

    await screen.findByText('Golden Hour Sessions')

    expect(screen.getByText('Cancellation closed')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).toBeNull()
  })
})
