import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthSession } from './useAuthSession.js'
import { getCurrentUser } from '../services/authService.js'

vi.mock('../services/authService.js', () => ({
  getCurrentUser: vi.fn(),
}))

describe('useAuthSession', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('restores the authenticated user from the cookie session', async () => {
    const account = { _id: 'user-1', name: 'Riya', role: 'admin' }
    getCurrentUser.mockResolvedValue({ user: account })

    const { result } = renderHook(() => useAuthSession())

    await waitFor(() => expect(result.current.user).toEqual(account))
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBe('')
  })

  it('treats an expired or missing cookie as a signed-out session', async () => {
    getCurrentUser.mockRejectedValue(Object.assign(new Error('Authentication required'), {
      status: 401,
    }))

    const { result } = renderHook(() => useAuthSession())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.user).toBeNull()
    expect(result.current.error).toBe('')
  })

  it('surfaces session restore failures and can retry', async () => {
    getCurrentUser.mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce({ user: { _id: 'user-1', name: 'Riya' } })

    const { result } = renderHook(() => useAuthSession())

    await waitFor(() => expect(result.current.error).toBe('Network unavailable'))
    await act(async () => result.current.retry())

    await waitFor(() => expect(result.current.user?._id).toBe('user-1'))
    expect(getCurrentUser).toHaveBeenCalledTimes(2)
  })
})
