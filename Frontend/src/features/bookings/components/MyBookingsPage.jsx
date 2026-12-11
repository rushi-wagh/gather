import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatEventDate, formatEventTime, formatTicketPrice } from '../../events/utils/formatEvent.js'
import { cancelBooking, getMyBookings } from '../services/bookingService.js'

const MyBookingsPage = ({ user, onOpenAuth }) => {
  const [bookings, setBookings] = useState([])
  const [loadState, setLoadState] = useState({ error: '', key: '' })
  const [cancelError, setCancelError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [cancellingId, setCancellingId] = useState('')
  const requestKey = user
    ? `${user._id || user.email || 'authenticated'}:${retryCount}`
    : ''
  const isLoading = Boolean(user) && loadState.key !== requestKey
  const error = cancelError || (loadState.key === requestKey ? loadState.error : '')

  useEffect(() => {
    if (!user) {
      return undefined
    }

    let isCurrent = true
    getMyBookings()
      .then((result) => {
        if (isCurrent) {
          setBookings(result)
          setLoadState({ error: '', key: requestKey })
        }
      })
      .catch((requestError) => {
        if (isCurrent) {
          setLoadState({
            error: requestError.message || 'We could not load your bookings.',
            key: requestKey,
          })
        }
      })

    return () => {
      isCurrent = false
    }
  }, [requestKey, user])

  if (!user) {
    return (
      <main className="booking-page mx-auto min-h-[65vh] max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12" id="main">
        <section className="empty-state glass-panel rounded-3xl px-6 py-12 text-center">
          <p className="section-eyebrow">YOUR PLANS, KEPT CLOSE</p>
          <h1 className="section-title mt-3">My bookings</h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-ink/65">
            Sign in to see your tickets and manage your upcoming plans.
          </p>
          <button
            className="button-primary mt-6"
            onClick={onOpenAuth}
            type="button"
          >
            Sign in to view bookings
          </button>
        </section>
      </main>
    )
  }

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId)
    setCancelError('')
    try {
      const cancelledBooking = await cancelBooking(bookingId)
      setBookings((current) => current.map((booking) => (
        booking._id === cancelledBooking._id
          ? { ...booking, status: cancelledBooking.status }
          : booking
      )))
    } catch (requestError) {
      setCancelError(requestError.message || 'We could not cancel this booking.')
    } finally {
      setCancellingId('')
    }
  }

  return (
    <main className="booking-page mx-auto min-h-[65vh] max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12" id="main">
      <header className="mb-10">
        <p className="section-eyebrow">YOUR PLANS, KEPT CLOSE</p>
        <h1 className="section-title mt-3">My bookings</h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-ink/65">
          Your tickets and upcoming plans, all in one place.
        </p>
      </header>

      {error && (
        <div className="booking-feedback mb-6" role="alert">
          <p>{error}</p>
          {isLoading && <span className="sr-only">Refreshing bookings</span>}
        </div>
      )}

      {isLoading ? (
        <div className="glass-panel rounded-3xl px-6 py-12 text-center" role="status">
          Loading your bookings…
        </div>
      ) : error && bookings.length === 0 ? (
        <div className="empty-state glass-panel rounded-3xl px-6 py-12 text-center">
          <h2 className="text-xl font-semibold">Your bookings didn’t load.</h2>
          <p className="mt-2 text-sm text-ink/65">{error}</p>
          <button
            className="button-secondary mt-5"
            onClick={() => {
              setCancelError('')
              setRetryCount((count) => count + 1)
            }}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state glass-panel rounded-3xl px-6 py-12 text-center">
          <h2 className="text-xl font-semibold">No tickets yet.</h2>
          <p className="mt-2 text-sm text-ink/65">
            Find something good to look forward to.
          </p>
          <Link className="button-primary mt-5" to="/#events">Explore upcoming events</Link>
        </div>
      ) : (
        <div aria-label="Your bookings" className="grid gap-4">
          {bookings.map((booking) => {
            const event = booking.eventId && typeof booking.eventId === 'object'
              ? booking.eventId
              : null
            const canCancel = booking.status === 'confirmed'
              && event?.startsAt
              && new Date(event.startsAt).getTime() > new Date().getTime()

            return (
              <article className="booking-card glass-panel rounded-3xl p-5 sm:p-7" key={booking._id}>
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="section-eyebrow">
                      {event?.category || 'EVENT BOOKING'}
                    </p>
                    <h2 className="mt-2 text-xl font-semibold tracking-[-0.035em] sm:text-2xl">
                      {event?.name || 'Event details unavailable'}
                    </h2>
                    {event && (
                      <p className="mt-2 text-sm text-ink/65">
                        {event.venue} <span aria-hidden="true">·</span>{' '}
                        {formatEventDate(event.startsAt)} at {formatEventTime(event.startsAt)}
                      </p>
                    )}
                    <p className="mt-4 text-sm font-medium">
                      {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                      <span aria-hidden="true"> · </span>
                      {formatTicketPrice(booking.totalPrice)}
                    </p>
                  </div>
                  <div className="flex flex-col items-start gap-3 sm:items-end">
                    <span className={`booking-status ${booking.status === 'confirmed' ? 'booking-status-confirmed' : 'booking-status-cancelled'}`}>
                      {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                    </span>
                    {canCancel ? (
                      <button
                        className="button-secondary"
                        disabled={cancellingId === booking._id}
                        onClick={() => handleCancel(booking._id)}
                        type="button"
                      >
                        {cancellingId === booking._id ? 'Cancelling…' : 'Cancel booking'}
                      </button>
                    ) : booking.status === 'confirmed' ? (
                      <span className="text-sm text-ink/60">Cancellation closed</span>
                    ) : null}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}

export default MyBookingsPage
