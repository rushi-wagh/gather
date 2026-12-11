import { useState } from 'react'
import Icon from './Icon.jsx'

const today = new Date()
const minimumEventDate = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
].join('-')

const EventSearchForm = ({ onSearch }) => {
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch({ date, query })
  }

  return (
    <section aria-label="Search for events" className="search-wrap mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
      <form className="glass-panel search-panel" onSubmit={handleSubmit}>
        <label className="search-field search-place">
          <span className="search-icon"><Icon className="h-5 w-5" name="search" /></span>
          <span className="search-label">What are you in the mood for?</span>
          <input
            aria-label="Search by event name"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Event name"
            type="search"
            value={query}
          />
        </label>
        <span aria-hidden="true" className="search-divider" />
        <label className="search-field search-date">
          <span className="search-icon"><Icon className="h-5 w-5" name="calendar" /></span>
          <span className="search-label">When are you free?</span>
          <input
            aria-label="Filter by event date"
            min={minimumEventDate}
            onChange={(event) => setDate(event.target.value)}
            type="date"
            value={date}
          />
        </label>
        <button className="button-primary search-button" type="submit">
          <Icon className="h-5 w-5" name="search" />
          <span>Find events</span>
        </button>
      </form>
    </section>
  )
}

export default EventSearchForm
