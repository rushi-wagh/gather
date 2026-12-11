import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminEventsPage from './AdminEventsPage.jsx'
import {
  addEventSeats,
  createAdminEvent,
  deleteAdminEvent,
  getAdminEvents,
  updateAdminEvent,
} from '../services/adminEventService.js'

vi.mock('../services/adminEventService.js', () => ({
  addEventSeats: vi.fn(),
  createAdminEvent: vi.fn(),
  deleteAdminEvent: vi.fn(),
  getAdminEvents: vi.fn(),
  updateAdminEvent: vi.fn(),
}))

const event = {
  _id: 'event-1',
  eventCode: 'GATH-1',
  name: 'Summer Fest',
  category: 'Music',
  venue: 'Oakland',
  startsAt: new Date(Date.now() + 86_400_000).toISOString(),
  ticketPrice: 28,
  availableSeats: 10,
}

describe('AdminEventsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getAdminEvents.mockResolvedValue([event])
    addEventSeats.mockResolvedValue({ ...event, availableSeats: 15 })
    createAdminEvent.mockResolvedValue({ ...event, _id: 'event-2', name: 'New Event' })
    updateAdminEvent.mockResolvedValue({ ...event, name: 'Updated Fest' })
    deleteAdminEvent.mockResolvedValue({ message: 'Event deleted' })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('loads the event list and adds seats with the requested quantity', async () => {
    const user = userEvent.setup()
    render(<AdminEventsPage />)

    expect(await screen.findByText('Summer Fest')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Add seats to Summer Fest' }))
    await user.type(screen.getByLabelText('Additional seats'), '5')
    await user.click(screen.getByRole('button', { name: 'Save seats' }))

    await waitFor(() => expect(addEventSeats).toHaveBeenCalledWith('event-1', 5))
    expect(await screen.findByText((_, element) => (
      element.tagName === 'P' && element.textContent.includes('15 seats available')
    ))).toBeTruthy()
  })

  it('creates an event from the complete admin form', async () => {
    render(<AdminEventsPage />)
    await screen.findByText('Summer Fest')

    fireEvent.change(screen.getByLabelText('Event code'), { target: { value: 'GATH-2' } })
    fireEvent.change(screen.getByLabelText('Event name'), { target: { value: 'New Event' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Arts' } })
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'Main Hall' } })
    fireEvent.change(screen.getByLabelText('Starts at'), { target: { value: '2027-07-20T19:30' } })
    fireEvent.change(screen.getByLabelText('Ticket price'), { target: { value: '18' } })
    fireEvent.change(screen.getByLabelText('Available seats'), { target: { value: '80' } })
    fireEvent.submit(screen.getByRole('button', { name: 'Create event' }).closest('form'))

    await waitFor(() => expect(createAdminEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        eventCode: 'GATH-2',
        name: 'New Event',
        category: 'Arts',
        venue: 'Main Hall',
        ticketPrice: 18,
        availableSeats: 80,
      }),
    ))
    expect(await screen.findByText('New Event')).toBeTruthy()
  })

  it('submits an event update and confirms deletion before removing it', async () => {
    const user = userEvent.setup()
    render(<AdminEventsPage />)

    await user.click(await screen.findByRole('button', { name: 'Edit Summer Fest' }))
    const nameInput = screen.getByLabelText('Event name')
    await user.clear(nameInput)
    await user.type(nameInput, 'Updated Fest')
    await user.click(screen.getByRole('button', { name: 'Update event' }))

    await waitFor(() => expect(updateAdminEvent).toHaveBeenCalledWith(
      'event-1',
      expect.objectContaining({ name: 'Updated Fest' }),
    ))
    expect(await screen.findByText('Updated Fest')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Delete Updated Fest' }))
    expect(window.confirm).toHaveBeenCalledWith(expect.stringContaining('Updated Fest'))
    await waitFor(() => expect(deleteAdminEvent).toHaveBeenCalledWith('event-1'))
    expect(screen.queryByText('Updated Fest')).toBeNull()
  })
})
