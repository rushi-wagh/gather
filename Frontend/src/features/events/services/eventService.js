import { apiRequest } from '../../../services/apiClient.js'

export const getUpcomingEvents = (options = {}) => apiRequest('/events', options)
  .then(({ events }) => events)

export const searchUpcomingEvents = ({ category, date, query }, options = {}) => {
  const parameters = new URLSearchParams()

  if (query?.trim()) {
    parameters.set('query', query.trim())
  }
  if (category?.trim()) {
    parameters.set('category', category.trim())
  }
  if (date) {
    parameters.set('startDate', new Date(`${date}T00:00:00`).toISOString())
    parameters.set('endDate', new Date(`${date}T23:59:59.999`).toISOString())
  }

  return apiRequest(`/events/search?${parameters.toString()}`, options)
    .then(({ events }) => events)
}
