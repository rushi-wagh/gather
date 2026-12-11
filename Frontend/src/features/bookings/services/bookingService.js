import { apiRequest } from '../../../services/apiClient.js'

export const createBooking = async (eventId, tickets) => {
  const { booking } = await apiRequest(
    `/events/${encodeURIComponent(eventId)}/book`,
    { body: { tickets }, method: 'POST' },
  )

  if (!booking) {
    throw new Error('The server did not return the new booking.')
  }

  return booking
}

export const getMyBookings = async () => {
  const { bookings } = await apiRequest('/bookings/me')

  if (!Array.isArray(bookings)) {
    throw new Error('The server returned an invalid bookings response.')
  }

  return bookings
}

export const cancelBooking = async (bookingId) => {
  const { booking } = await apiRequest(
    `/bookings/${encodeURIComponent(bookingId)}/cancel`,
    { method: 'POST' },
  )

  if (!booking) {
    throw new Error('The server did not return the cancelled booking.')
  }

  return booking
}
