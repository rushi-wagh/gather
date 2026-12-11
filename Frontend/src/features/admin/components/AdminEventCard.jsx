import { formatEventDate, formatEventTime, formatTicketPrice } from '../../events/utils/formatEvent.js'

const AdminEventCard = ({
  event,
  isAddingSeats,
  isDeleting,
  onAddSeats,
  onDelete,
  onEdit,
  onSeatCountChange,
  onToggleAddSeats,
  seatCount,
}) => (
  <article className="admin-event-card glass-panel rounded-3xl p-5 sm:p-6">
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
      <div>
        <p className="section-eyebrow">{event.category} <span aria-hidden="true">·</span> {event.eventCode}</p>
        <h3 className="mt-2 text-xl font-semibold tracking-[-0.035em]">{event.name}</h3>
        <p className="mt-2 text-sm text-ink/65">
          {event.venue} <span aria-hidden="true">·</span>{' '}
          {formatEventDate(event.startsAt)} at {formatEventTime(event.startsAt)}
        </p>
        <p className="mt-3 text-sm font-medium">
          {event.availableSeats} {event.availableSeats === 1 ? 'seat' : 'seats'} available
          <span aria-hidden="true"> · </span>
          {formatTicketPrice(event.ticketPrice)} per ticket
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="button-secondary" onClick={onEdit} type="button">
          Edit {event.name}
        </button>
        <button className="button-secondary" onClick={onToggleAddSeats} type="button">
          {isAddingSeats ? 'Close seat form' : `Add seats to ${event.name}`}
        </button>
        <button
          className="button-secondary admin-delete-button"
          disabled={isDeleting}
          onClick={onDelete}
          type="button"
        >
          {isDeleting ? 'Deleting…' : `Delete ${event.name}`}
        </button>
      </div>
    </div>
    {isAddingSeats && (
      <form className="admin-seat-form mt-5" onSubmit={onAddSeats}>
        <label className="auth-field">
          <span>Additional seats</span>
          <input
            min="1"
            onChange={(changeEvent) => onSeatCountChange(changeEvent.target.value)}
            required
            step="1"
            type="number"
            value={seatCount}
          />
        </label>
        <button className="button-primary" type="submit">Save seats</button>
      </form>
    )}
  </article>
)

export default AdminEventCard
