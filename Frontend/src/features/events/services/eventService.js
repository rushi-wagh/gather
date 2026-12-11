import { apiRequest } from '../../../services/apiClient.js'

export const getUpcomingEvents = (options = {}) => apiRequest('/events', options)
  .then(({ events }) => events)

export const searchUpcomingEvents = ({ category, date, query }, options = {}) => {
  const parameters = new URLSearchParams()

  if (query?.trim()) {
    parameters.set('name', query.trim())
  }
  if (category?.trim()) {
    parameters.set('category', category.trim())
  }
  if (date) {
    parameters.set('startDate', date)
    parameters.set('endDate', date)
  }

  return apiRequest(`/events/search?${parameters.toString()}`, options)
    .then(({ events }) => events)
}
