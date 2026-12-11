import { apiRequest } from '../../../services/apiClient.js'

const requireEvent = (event) => {
  if (!event?._id) {
    throw new Error('The server did not return the saved event.')
  }
  return event
}

export const getAdminEvents = async () => {
  const { events } = await apiRequest('/events')
  if (!Array.isArray(events)) {
    throw new Error('The server returned an invalid events response.')
  }
  return events
}

export const createAdminEvent = async (event) => {
  const { event: createdEvent } = await apiRequest('/events', {
    body: event,
    method: 'POST',
  })
  return requireEvent(createdEvent)
}

export const updateAdminEvent = async (eventId, fields) => {
  const { event } = await apiRequest(`/events/${encodeURIComponent(eventId)}`, {
    body: fields,
    method: 'PUT',
  })
  return requireEvent(event)
}

export const deleteAdminEvent = (eventId) => apiRequest(
  `/events/${encodeURIComponent(eventId)}`,
  { method: 'DELETE' },
)

export const addEventSeats = async (eventId, seats) => {
  const { event } = await apiRequest(
    `/events/${encodeURIComponent(eventId)}/add-seats`,
    { body: { seats }, method: 'POST' },
  )
  return requireEvent(event)
}
