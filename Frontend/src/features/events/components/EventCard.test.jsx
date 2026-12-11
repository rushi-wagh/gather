import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import EventCard from './EventCard.jsx'

const createEvent = (overrides = {}) => ({
  _id: 'event-1',
  name: 'Golden Hour Sessions',
  category: 'Live music',
  venue: 'Oakland',
  startsAt: new Date(Date.now() + 60_000).toISOString(),
  ticketPrice: 28,
  availableSeats: 4,
  ...overrides,
})

describe('EventCard', () => {
  it('offers booking for a future event with seats', async () => {
    const user = userEvent.setup()
    const onBook = vi.fn()
    render(<EventCard event={createEvent()} onBook={onBook} />)

    await user.click(screen.getByRole('button', { name: 'Book tickets' }))

    expect(onBook).toHaveBeenCalledOnce()
  })

  it.each([
    ['sold-out events', { availableSeats: 0 }],
    ['events that have started', { startsAt: new Date(Date.now() - 60_000).toISOString() }],
  ])('disables booking for %s', (_description, eventOverrides) => {
    render(<EventCard event={createEvent(eventOverrides)} onBook={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Booking unavailable' }).disabled).toBe(true)
  })
})
