import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  addEventSeats,
  createAdminEvent,
  deleteAdminEvent,
  getAdminEvents,
  updateAdminEvent,
} from './adminEventService.js'

const event = {
  _id: 'event-1',
  eventCode: 'GATH-1',
  name: 'Summer Fest',
  category: 'Music',
  venue: 'Oakland',
  startsAt: '2027-07-20T19:30:00.000Z',
  ticketPrice: 28,
  availableSeats: 40,
}

describe('adminEventService', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ events: [event], event, message: 'Event deleted' }),
    }))
  })

  it('loads events for the admin event list', async () => {
    await expect(getAdminEvents()).resolves.toEqual([event])
    expect(fetch).toHaveBeenCalledWith('/api/events', expect.objectContaining({
      credentials: 'include',
      method: 'GET',
    }))
  })

  it('creates an event with the admin-only endpoint', async () => {
    const payload = { eventCode: 'GATH-2', name: 'New Event' }
    await expect(createAdminEvent(payload)).resolves.toEqual(event)

    expect(fetch).toHaveBeenCalledWith('/api/events', expect.objectContaining({
      body: JSON.stringify(payload),
      method: 'POST',
    }))
  })

  it('updates, deletes, and adds seats through their matching routes', async () => {
    await updateAdminEvent('event-1', { name: 'Updated Fest' })
    expect(fetch).toHaveBeenLastCalledWith('/api/events/event-1', expect.objectContaining({
      body: JSON.stringify({ name: 'Updated Fest' }),
      method: 'PUT',
    }))

    await deleteAdminEvent('event-1')
    expect(fetch).toHaveBeenLastCalledWith('/api/events/event-1', expect.objectContaining({
      method: 'DELETE',
    }))

    await addEventSeats('event-1', 5)
    expect(fetch).toHaveBeenLastCalledWith('/api/events/event-1/add-seats', expect.objectContaining({
      body: JSON.stringify({ seats: 5 }),
      method: 'POST',
    }))
  })
})
