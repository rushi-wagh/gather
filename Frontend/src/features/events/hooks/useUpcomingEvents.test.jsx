import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useUpcomingEvents } from './useUpcomingEvents.js'

const event = {
  _id: 'event-1',
  name: 'Golden Hour Sessions',
  category: 'Live music',
  venue: 'Oakland',
  startsAt: '2027-01-16T19:30:00.000Z',
  ticketPrice: 28,
  availableSeats: 40,
}

describe('useUpcomingEvents', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ events: [event] }),
    }))
  })

  it('loads live events and derives available categories from them', async () => {
    const { result } = renderHook(() => useUpcomingEvents({}))

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.events).toEqual([event])
    expect(result.current.categories).toEqual(['Live music'])
    expect(fetch).toHaveBeenCalledWith('/api/events', expect.any(Object))
  })

  it('runs a new backend search when filters change', async () => {
    const { result, rerender } = renderHook(
      ({ filters }) => useUpcomingEvents(filters),
      { initialProps: { filters: {} } },
    )

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    rerender({ filters: { query: 'Golden Hour', category: 'Live music', date: '2027-01-16' } })
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))

    expect(fetch.mock.calls[1][0]).toContain('/api/events/search?')
    expect(fetch.mock.calls[1][0]).toContain('query=Golden+Hour')
  })

  it('supports retrying a failed event request', async () => {
    fetch.mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ events: [event] }),
      })

    const { result } = renderHook(() => useUpcomingEvents({}))

    await waitFor(() => expect(result.current.error).toBe('Network unavailable'))
    await act(async () => result.current.retry())
    await waitFor(() => expect(result.current.events).toEqual([event]))
  })
})
