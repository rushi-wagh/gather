import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCurrentUser, login, logout, register } from './authService.js'

describe('auth service', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ user: { _id: 'user-1', email: 'riya@example.com' } }),
    }))
  })

  it('registers without sending client-controlled role or token data', async () => {
    const credentials = {
      name: 'Riya Shah',
      email: 'riya@example.com',
      password: 'CorrectHorse123!',
    }

    await register(credentials)

    expect(fetch).toHaveBeenCalledWith('/api/auth/register', {
      body: JSON.stringify(credentials),
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })
  })

  it('logs in through the API and includes credentials for the HttpOnly cookie', async () => {
    const credentials = { email: 'riya@example.com', password: 'CorrectHorse123!' }

    await login(credentials)

    expect(fetch).toHaveBeenCalledWith('/api/auth/login', expect.objectContaining({
      body: JSON.stringify(credentials),
      credentials: 'include',
      method: 'POST',
    }))
  })

  it('restores the authenticated user through the cookie-backed endpoint', async () => {
    await getCurrentUser()

    expect(fetch).toHaveBeenCalledWith('/api/auth/me', expect.objectContaining({
      credentials: 'include',
      method: 'GET',
    }))
  })

  it('clears the current server session through the logout endpoint', async () => {
    await logout()

    expect(fetch).toHaveBeenCalledWith('/api/auth/logout', expect.objectContaining({
      credentials: 'include',
      method: 'POST',
    }))
  })
})
