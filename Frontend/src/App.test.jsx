import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import { useAuthSession } from './features/auth/hooks/useAuthSession.js'
import { getAdminEvents } from './features/admin/services/adminEventService.js'
import { useUpcomingEvents } from './features/events/hooks/useUpcomingEvents.js'

vi.mock('./features/auth/hooks/useAuthSession.js', () => ({
  useAuthSession: vi.fn(),
}))

vi.mock('./features/events/hooks/useUpcomingEvents.js', () => ({
  useUpcomingEvents: vi.fn(),
}))

vi.mock('./features/admin/services/adminEventService.js', () => ({
  addEventSeats: vi.fn(),
  createAdminEvent: vi.fn(),
  deleteAdminEvent: vi.fn(),
  getAdminEvents: vi.fn(),
  updateAdminEvent: vi.fn(),
}))

describe('App routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useUpcomingEvents.mockReturnValue({
      categories: [],
      error: '',
      events: [],
      isLoading: false,
      retry: vi.fn(),
    })
    getAdminEvents.mockResolvedValue([])
  })

  it('shows admin event controls only to an admin account', async () => {
    useAuthSession.mockReturnValue({
      authenticate: vi.fn(),
      error: '',
      isLoggingOut: false,
      isLoading: false,
      logout: vi.fn().mockResolvedValue(true),
      retry: vi.fn(),
      user: { _id: 'admin-1', name: 'Riya', role: 'admin' },
    })
    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Event management' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Event studio' })).toBeTruthy()
    const logout = useAuthSession.mock.results[0].value.logout
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    await waitFor(() => expect(logout).toHaveBeenCalledOnce())
    expect(await screen.findByText('Make time for out there')).toBeTruthy()
    unmount()

    useAuthSession.mockReturnValue({
      authenticate: vi.fn(),
      error: '',
      isLoggingOut: false,
      isLoading: false,
      logout: vi.fn(),
      retry: vi.fn(),
      user: { _id: 'user-1', name: 'Riya', role: 'user' },
    })
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByText('This area is available to admin accounts only.')).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Create an event' })).toBeNull()
  })

  it('submits homepage keywords and clears an empty filtered result', () => {
    useAuthSession.mockReturnValue({
      authenticate: vi.fn(),
      error: '',
      isLoggingOut: false,
      isLoading: false,
      logout: vi.fn(),
      retry: vi.fn(),
      user: null,
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    const searchInput = screen.getByRole('searchbox', {
      name: 'Search by event, venue, or category',
    })
    fireEvent.change(searchInput, { target: { value: 'Main Hall' } })
    fireEvent.submit(searchInput.closest('form'))

    expect(useUpcomingEvents).toHaveBeenLastCalledWith({ date: '', query: 'Main Hall' })
    expect(screen.getByRole('heading', { name: 'No events match those filters.' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(useUpcomingEvents).toHaveBeenLastCalledWith({})
    expect(screen.getByRole('searchbox', {
      name: 'Search by event, venue, or category',
    }).value).toBe('')
  })
})
