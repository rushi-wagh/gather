import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cancelBooking, createBooking, getMyBookings } from './bookingService.js'

describe('bookingService', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ bookings: [] }),
    }))
  })

  it('creates a booking with the selected ticket quantity and cookie credentials', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ booking: { _id: 'booking-1' } }),
    })

    await createBooking('event/one', 2)

    expect(fetch).toHaveBeenCalledWith('/api/events/event%2Fone/book', {
      body: JSON.stringify({ tickets: 2 }),
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })
  })

  it('loads the signed-in user booking history', async () => {
    await getMyBookings()

    expect(fetch).toHaveBeenCalledWith('/api/bookings/me', expect.objectContaining({
      credentials: 'include',
      method: 'GET',
    }))
  })

  it('cancels the selected booking using the protected endpoint', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ booking: { _id: 'booking-1' } }),
    })

    await cancelBooking('booking-1')

    expect(fetch).toHaveBeenCalledWith('/api/bookings/booking-1/cancel', expect.objectContaining({
      credentials: 'include',
      method: 'POST',
    }))
  })
})
