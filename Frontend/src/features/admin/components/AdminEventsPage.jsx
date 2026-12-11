import { useEffect, useState } from 'react'
import AdminEventCard from './AdminEventCard.jsx'
import AdminEventForm from './AdminEventForm.jsx'
import {
  addEventSeats,
  createAdminEvent,
  deleteAdminEvent,
  getAdminEvents,
  updateAdminEvent,
} from '../services/adminEventService.js'

const AdminEventsPage = () => {
  const [events, setEvents] = useState([])
  const [loadState, setLoadState] = useState({ error: '', key: -1 })
  const [retryCount, setRetryCount] = useState(0)
  const [editingEvent, setEditingEvent] = useState(null)
  const [seatEventId, setSeatEventId] = useState('')
  const [seatCount, setSeatCount] = useState('')
  const [savingAction, setSavingAction] = useState('')
  const [deletingId, setDeletingId] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const isLoading = loadState.key !== retryCount
  const loadError = loadState.key === retryCount ? loadState.error : ''

  useEffect(() => {
    let isCurrent = true
    getAdminEvents()
      .then((result) => {
        if (isCurrent) {
          setEvents(result)
          setLoadState({ error: '', key: retryCount })
        }
      })
      .catch((requestError) => {
        if (isCurrent) {
          setLoadState({
            error: requestError.message || 'We could not load the event list.',
            key: retryCount,
          })
        }
      })

    return () => {
      isCurrent = false
    }
  }, [retryCount])

  const clearFeedback = () => {
    setActionError('')
    setNotice('')
  }

  const handleSave = async (fields) => {
    setSavingAction('event')
    clearFeedback()
    try {
      const savedEvent = editingEvent
        ? await updateAdminEvent(editingEvent._id, fields)
        : await createAdminEvent(fields)
      setEvents((current) => (
        editingEvent
          ? current.map((event) => event._id === savedEvent._id ? savedEvent : event)
          : [savedEvent, ...current]
      ))
      setNotice(editingEvent ? 'Event updated successfully.' : 'Event created successfully.')
      setEditingEvent(null)
    } catch (requestError) {
      setActionError(requestError.message || 'We could not save this event.')
    } finally {
      setSavingAction('')
    }
  }

  const handleDelete = async (event) => {
    if (!window.confirm(`Delete "${event.name}"? This will remove it from upcoming events.`)) {
      return
    }

    setDeletingId(event._id)
    clearFeedback()
    try {
      await deleteAdminEvent(event._id)
      setEvents((current) => current.filter((item) => item._id !== event._id))
      if (editingEvent?._id === event._id) {
        setEditingEvent(null)
      }
      setNotice(`${event.name} was deleted.`)
    } catch (requestError) {
      setActionError(requestError.message || 'We could not delete this event.')
    } finally {
      setDeletingId('')
    }
  }

  const handleAddSeats = async (eventId, submitEvent) => {
    submitEvent.preventDefault()
    const seats = Number(seatCount)
    if (!Number.isSafeInteger(seats) || seats < 1) {
      setActionError('Enter a positive whole number of seats.')
      return
    }

    setSavingAction('seats')
    clearFeedback()
    try {
      const updatedEvent = await addEventSeats(eventId, seats)
      setEvents((current) => current.map((event) => (
        event._id === updatedEvent._id ? updatedEvent : event
      )))
      setSeatEventId('')
      setSeatCount('')
      setNotice(`${seats} seats added to ${updatedEvent.name}.`)
    } catch (requestError) {
      setActionError(requestError.message || 'We could not add seats.')
    } finally {
      setSavingAction('')
    }
  }

  return (
    <main className="admin-page mx-auto min-h-[65vh] max-w-[1320px] px-5 py-14 sm:px-8 sm:py-18 lg:px-12" id="main">
      <header className="mb-9">
        <p className="section-eyebrow">GATHER ADMIN</p>
        <h1 className="section-title mt-3">Event management</h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-ink/65">
          Create events, keep details current, and manage ticket availability.
        </p>
      </header>

      <AdminEventForm
        initialEvent={editingEvent}
        isSaving={savingAction === 'event'}
        key={editingEvent?._id || 'new-event'}
        onCancel={() => setEditingEvent(null)}
        onSubmit={handleSave}
      />

      {(actionError || loadError) && (
        <div className="booking-feedback mt-6" role="alert">
          <p>{actionError || loadError}</p>
          {loadError && (
            <button
              className="mt-2 font-semibold underline"
              onClick={() => setRetryCount((count) => count + 1)}
              type="button"
            >
              Try loading again
            </button>
          )}
        </div>
      )}
      {notice && <p className="auth-notice mt-5" role="status">{notice}</p>}

      <section aria-labelledby="admin-events-title" className="mt-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="section-eyebrow">UPCOMING</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]" id="admin-events-title">
              Manage events
            </h2>
          </div>
          <span className="text-sm text-ink/60">{events.length} {events.length === 1 ? 'event' : 'events'}</span>
        </div>

        {isLoading ? (
          <div className="glass-panel rounded-3xl px-6 py-10 text-center" role="status">
            Loading events…
          </div>
        ) : loadError ? null : events.length === 0 ? (
          <div className="empty-state glass-panel rounded-3xl px-6 py-10 text-center">
            <h3 className="text-lg font-semibold">No upcoming events yet.</h3>
            <p className="mt-2 text-sm text-ink/65">Create an event above to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {events.map((event) => (
              <AdminEventCard
                event={event}
                isAddingSeats={seatEventId === event._id}
                isDeleting={deletingId === event._id}
                key={event._id}
                onAddSeats={(submitEvent) => handleAddSeats(event._id, submitEvent)}
                onDelete={() => handleDelete(event)}
                onEdit={() => {
                  setEditingEvent(event)
                  clearFeedback()
                }}
                onSeatCountChange={setSeatCount}
                onToggleAddSeats={() => {
                  setSeatEventId((current) => current === event._id ? '' : event._id)
                  setSeatCount('')
                  clearFeedback()
                }}
                seatCount={seatCount}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default AdminEventsPage
