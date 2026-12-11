import { useEffect, useState } from 'react'
import Icon from '../../../components/Icon.jsx'
import { formatEventDate, formatEventTime, formatTicketPrice } from '../utils/formatEvent.js'

const EventCard = ({ event, onBook }) => {
  const startsAt = new Date(event.startsAt).getTime()
  const [hasStarted, setHasStarted] = useState(
    () => !Number.isFinite(startsAt) || startsAt <= Date.now(),
  )
  const isSoldOut = event.availableSeats <= 0
  const canBook = !hasStarted && !isSoldOut

  useEffect(() => {
    if (hasStarted || !Number.isFinite(startsAt)) {
      return undefined
    }

    const timer = window.setTimeout(
      () => setHasStarted(true),
      Math.max(0, startsAt - Date.now()),
    )
    return () => window.clearTimeout(timer)
  }, [hasStarted, startsAt])

  return (
    <article className="event-card group overflow-hidden rounded-[1.65rem]">
      <div aria-hidden="true" className="event-image-wrap event-artwork relative overflow-hidden">
        <span className="artwork-orbit artwork-orbit-one" />
        <span className="artwork-orbit artwork-orbit-two" />
        <span className="artwork-symbol"><Icon className="h-10 w-10" name="ticket" /></span>
        <span className="artwork-category">{event.category}</span>
        <span className="glass-panel absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide">
          {event.category}
        </span>
        <span className="price-pill absolute bottom-4 right-4 rounded-full px-3.5 py-2 text-sm font-bold">
          {formatTicketPrice(event.ticketPrice)}
        </span>
      </div>
      <div className="p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm font-medium text-ink/65">
          <span>{formatEventDate(event.startsAt)}</span>
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-coral" />
          <span>{formatEventTime(event.startsAt)}</span>
        </div>
        <h3 className="text-xl font-semibold tracking-[-0.035em] sm:text-[1.35rem]">
          {event.name}
        </h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-ink/65">
          <Icon className="h-4 w-4 text-coral" name="location" />
          {event.venue}
        </p>
        <p className="mt-4 border-t border-ink/10 pt-3 text-xs font-semibold text-ink/65">
          {!isSoldOut
            ? `${event.availableSeats} ${event.availableSeats === 1 ? 'seat' : 'seats'} available`
            : 'Sold out'}
        </p>
        <button
          aria-label={canBook ? undefined : 'Booking unavailable'}
          className="button-primary mt-4 w-full"
          disabled={!canBook}
          onClick={() => onBook(event)}
          type="button"
        >
          {canBook ? 'Book tickets' : hasStarted ? 'Event started' : 'Sold out'}
        </button>
      </div>
    </article>
  )
}

export default EventCard
