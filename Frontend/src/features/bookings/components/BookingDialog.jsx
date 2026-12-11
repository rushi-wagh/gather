import { useEffect, useRef, useState } from 'react'
import Icon from '../../../components/Icon.jsx'
import { formatTicketPrice } from '../../events/utils/formatEvent.js'
import { createBooking } from '../services/bookingService.js'

const BookingDialog = ({ event, isOpen, onBooked, onClose }) => {
  const dialogRef = useRef(null)
  const [tickets, setTickets] = useState('1')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isBooked, setIsBooked] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && isOpen && !dialog.open) {
      dialog.showModal()
    }
  }, [isOpen])

  if (!isOpen || !event) {
    return null
  }

  const closeDialog = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close()
    }
    onClose()
  }

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await createBooking(event._id, Number(tickets))
      setIsBooked(true)
      onBooked()
    } catch (requestError) {
      setError(requestError.message || 'We could not complete that booking.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      aria-labelledby="booking-title"
      className="auth-dialog"
      onCancel={(dialogEvent) => {
        dialogEvent.preventDefault()
        closeDialog()
      }}
      onClick={(dialogEvent) => {
        if (dialogEvent.target === dialogEvent.currentTarget) {
          closeDialog()
        }
      }}
      ref={dialogRef}
    >
      <div className="auth-dialog-inner">
        <button
          aria-label="Close booking dialog"
          className="auth-close glass-panel"
          onClick={closeDialog}
          type="button"
        >
          <span aria-hidden="true">×</span>
        </button>
        <div className="auth-brand brand-mark">
          <span className="brand-symbol"><Icon className="h-4 w-4" name="ticket" /></span>
          <span>gather<span className="brand-period">.</span></span>
        </div>
        <p className="section-eyebrow mt-6">MAKE IT A PLAN</p>
        <h2 className="auth-title mt-2" id="booking-title">{event.name}</h2>
        <p className="mt-2 text-sm leading-6 text-ink/65">
          Choose how many tickets you need. Each ticket is {formatTicketPrice(event.ticketPrice)}.
        </p>

        {error && <p className="auth-error" role="alert">{error}</p>}
        {isBooked ? (
          <div className="mt-6">
            <p className="auth-notice" role="status">Your tickets are booked.</p>
            <button className="button-primary auth-submit" onClick={closeDialog} type="button">
              Done
            </button>
          </div>
        ) : (
          <form className="auth-form mt-6" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span>Number of tickets</span>
              <input
                autoFocus
                disabled={isSubmitting}
                max={event.availableSeats}
                min="1"
                name="tickets"
                onChange={(changeEvent) => setTickets(changeEvent.target.value)}
                required
                step="1"
                type="number"
                value={tickets}
              />
            </label>
            <p className="text-sm text-ink/65">
              {event.availableSeats} {event.availableSeats === 1 ? 'seat' : 'seats'} available
              <span aria-hidden="true"> · </span>
              Total {formatTicketPrice(event.ticketPrice * Number(tickets || 0))}
            </p>
            <button
              className="button-primary auth-submit"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Booking…' : 'Confirm booking'}
              <Icon className="h-4 w-4" name="arrow" />
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}

export default BookingDialog
