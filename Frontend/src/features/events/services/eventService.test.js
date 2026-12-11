import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getUpcomingEvents, searchUpcomingEvents } from './eventService.js'

const event = {
  _id: 'event-1',
  name: 'Golden Hour Sessions',
  category: 'Live music',
  venue: 'Oakland',
  startsAt: '2027-01-16T19:30:00.000Z',
  ticketPrice: 28,
  availableSeats: 40,
}

describe('event service', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('loads upcoming events from the backend response shape', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ events: [event] }),
    })

    await expect(getUpcomingEvents()).resolves.toEqual([event])
    expect(fetch).toHaveBeenCalledWith('/api/events', {
      credentials: 'include',
      headers: {},
      method: 'GET',
    })
  })

  it('maps event search filters to the backend query contract', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ events: [event] }),
    })

    await searchUpcomingEvents({
      query: 'Golden Hour',
      category: 'Live music',
      date: '2027-01-16',
    })

    expect(fetch).toHaveBeenCalledWith(
      '/api/events/search?name=Golden+Hour&category=Live+music&startDate=2027-01-16&endDate=2027-01-16',
      expect.objectContaining({ credentials: 'include' }),
    )
  })

  it('surfaces backend errors instead of showing an empty success state', async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ message: 'Events are temporarily unavailable' }),
    })

    await expect(getUpcomingEvents()).rejects.toMatchObject({
      message: 'Events are temporarily unavailable',
      status: 503,
    })
  })
})
