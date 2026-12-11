import { useCallback, useEffect, useState } from 'react'
import { getUpcomingEvents, searchUpcomingEvents } from '../services/eventService.js'

const initialState = {
  categories: [],
  error: '',
  events: [],
  requestKey: '',
}

const useUpcomingEvents = (filters = {}) => {
  const { category = '', date = '', query = '' } = filters
  const [state, setState] = useState(initialState)
  const [requestNumber, setRequestNumber] = useState(0)
  const requestKey = JSON.stringify([category, date, query, requestNumber])

  useEffect(() => {
    const controller = new AbortController()
    const hasFilters = Boolean(category || date || query.trim())
    const loadEvents = hasFilters
      ? searchUpcomingEvents({ category, date, query }, { signal: controller.signal })
      : getUpcomingEvents({ signal: controller.signal })

    loadEvents.then((events) => {
      if (controller.signal.aborted) {
        return
      }

      setState((current) => ({
        categories: hasFilters
          ? current.categories
          : [...new Set(events.map((event) => event.category))].sort((a, b) => a.localeCompare(b)),
        error: '',
        events,
        requestKey,
      }))
    }).catch((error) => {
      if (controller.signal.aborted || error.name === 'AbortError') {
        return
      }

      setState((current) => ({
        ...current,
        error: error.message || 'Upcoming events could not be loaded.',
        events: [],
        requestKey,
      }))
    })

    return () => controller.abort()
  }, [category, date, query, requestKey, requestNumber])

  const retry = useCallback(() => {
    setRequestNumber((current) => current + 1)
  }, [])

  const requestIsCurrent = state.requestKey === requestKey

  return {
    categories: state.categories,
    error: requestIsCurrent ? state.error : '',
    events: requestIsCurrent ? state.events : [],
    isLoading: !requestIsCurrent,
    retry,
  }
}

export { useUpcomingEvents }
