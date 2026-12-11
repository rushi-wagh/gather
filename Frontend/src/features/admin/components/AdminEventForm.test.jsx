import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AdminEventForm from './AdminEventForm.jsx'

describe('AdminEventForm', () => {
  it('submits the complete event payload with numeric fields normalized', async () => {
    const onSubmit = vi.fn()
    render(<AdminEventForm isSaving={false} onSubmit={onSubmit} />)

    fireEvent.change(screen.getByLabelText('Event code'), { target: { value: 'GATH-42' } })
    fireEvent.change(screen.getByLabelText('Event name'), { target: { value: 'Summer Fest' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Music' } })
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'Oakland Hall' } })
    fireEvent.change(screen.getByLabelText('Starts at'), { target: { value: '2027-07-20T19:30' } })
    fireEvent.change(screen.getByLabelText('Ticket price'), { target: { value: '28.5' } })
    fireEvent.change(screen.getByLabelText('Available seats'), { target: { value: '40' } })
    fireEvent.submit(screen.getByRole('button', { name: 'Create event' }).closest('form'))

    expect(onSubmit).toHaveBeenCalledOnce()
    const payload = onSubmit.mock.calls[0][0]
    expect(payload).toMatchObject({
      eventCode: 'GATH-42',
      name: 'Summer Fest',
      category: 'Music',
      venue: 'Oakland Hall',
      ticketPrice: 28.5,
      availableSeats: 40,
    })
    expect(new Date(payload.startsAt).getTime()).toBe(new Date('2027-07-20T19:30').getTime())
  })

  it('prefills the event being edited and offers a cancel action', () => {
    const onCancel = vi.fn()
    render(
      <AdminEventForm
        initialEvent={{
          _id: 'event-1',
          eventCode: 'GATH-1',
          name: 'Summer Fest',
          category: 'Music',
          venue: 'Oakland',
          startsAt: '2027-07-20T19:30:00.000Z',
          ticketPrice: 28,
          availableSeats: 40,
        }}
        isSaving={false}
        onCancel={onCancel}
        onSubmit={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Event name').value).toBe('Summer Fest')
    expect(screen.getByRole('button', { name: 'Update event' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel editing' }))
    expect(onCancel).toHaveBeenCalledOnce()
  })
})
