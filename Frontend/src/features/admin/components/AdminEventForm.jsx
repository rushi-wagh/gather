import { useState } from 'react'

const toLocalDateTime = (value) => {
  if (!value) {
    return ''
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return localDate.toISOString().slice(0, 16)
}

const toFormValues = (event) => ({
  availableSeats: event ? String(event.availableSeats) : '',
  category: event?.category || '',
  eventCode: event?.eventCode || '',
  name: event?.name || '',
  startsAt: toLocalDateTime(event?.startsAt),
  ticketPrice: event ? String(event.ticketPrice) : '',
  venue: event?.venue || '',
})

const AdminEventForm = ({ initialEvent, isSaving, onCancel, onSubmit }) => {
  const [form, setForm] = useState(() => toFormValues(initialEvent))
  const [validationError, setValidationError] = useState('')
  const isEditing = Boolean(initialEvent)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setValidationError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setValidationError('')
    const startsAt = new Date(form.startsAt)
    const ticketPrice = Number(form.ticketPrice)
    const availableSeats = Number(form.availableSeats)

    if (Number.isNaN(startsAt.getTime())) {
      setValidationError('Choose a valid event date and time.')
      return
    }
    if (!form.ticketPrice.trim() || !Number.isFinite(ticketPrice) || ticketPrice < 0) {
      setValidationError('Enter a non-negative ticket price.')
      return
    }
    if (!form.availableSeats.trim() || !Number.isSafeInteger(availableSeats) || availableSeats < 0) {
      setValidationError('Enter a non-negative whole number of seats.')
      return
    }

    onSubmit({
      ...form,
      availableSeats,
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      category: form.category.trim(),
      venue: form.venue.trim(),
      startsAt: startsAt.toISOString(),
      ticketPrice,
    })
  }

  return (
    <section aria-labelledby="admin-event-form-title" className="admin-form-panel glass-panel rounded-3xl p-5 sm:p-7">
      <div className="mb-6">
        <p className="section-eyebrow">{isEditing ? 'KEEP THE DETAILS FRESH' : 'ADD SOMETHING TO LOOK FORWARD TO'}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]" id="admin-event-form-title">
          {isEditing ? 'Edit event details' : 'Create an event'}
        </h2>
      </div>

      {validationError && <p className="auth-error mb-4" role="alert">{validationError}</p>}

      <form className="admin-event-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span>Event code</span>
          <input autoComplete="off" disabled={isSaving} maxLength="200" name="eventCode" onChange={handleChange} required value={form.eventCode} />
        </label>
        <label className="auth-field">
          <span>Event name</span>
          <input disabled={isSaving} maxLength="200" name="name" onChange={handleChange} required value={form.name} />
        </label>
        <label className="auth-field">
          <span>Category</span>
          <input disabled={isSaving} maxLength="200" name="category" onChange={handleChange} required value={form.category} />
        </label>
        <label className="auth-field">
          <span>Venue</span>
          <input disabled={isSaving} maxLength="200" name="venue" onChange={handleChange} required value={form.venue} />
        </label>
        <label className="auth-field">
          <span>Starts at</span>
          <input disabled={isSaving} name="startsAt" onChange={handleChange} required type="datetime-local" value={form.startsAt} />
        </label>
        <label className="auth-field">
          <span>Ticket price</span>
          <input disabled={isSaving} min="0" name="ticketPrice" onChange={handleChange} required step="0.01" type="number" value={form.ticketPrice} />
        </label>
        <label className="auth-field">
          <span>Available seats</span>
          <input disabled={isSaving} min="0" name="availableSeats" onChange={handleChange} required step="1" type="number" value={form.availableSeats} />
        </label>
        <div className="admin-form-actions">
          <button className="button-primary" disabled={isSaving} type="submit">
            {isSaving ? 'Saving…' : isEditing ? 'Update event' : 'Create event'}
          </button>
          {isEditing && (
            <button className="button-secondary" disabled={isSaving} onClick={onCancel} type="button">
              Cancel editing
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

export default AdminEventForm
