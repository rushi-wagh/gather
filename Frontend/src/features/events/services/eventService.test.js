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

  it('maps keyword, category, and local-calendar date filters to the backend query contract', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ events: [event] }),
    })

    await searchUpcomingEvents({
      query: 'Golden Hour',
      category: 'Live music',
      date: '2027-01-16',
    })

    const [url, options] = fetch.mock.calls[0]
    const parameters = new URL(url, 'http://localhost').searchParams

    expect(url).toContain('/api/events/search?')
    expect(options).toEqual(expect.objectContaining({ credentials: 'include' }))
    expect(parameters.get('query')).toBe('Golden Hour')
    expect(parameters.get('category')).toBe('Live music')
    expect(parameters.get('startDate')).toBe(new Date('2027-01-16T00:00:00').toISOString())
    expect(parameters.get('endDate')).toBe(new Date('2027-01-16T23:59:59.999').toISOString())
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
