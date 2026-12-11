import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AuthDialog from './AuthDialog.jsx'
import { login, register } from '../services/authService.js'

vi.mock('../services/authService.js', () => ({
  login: vi.fn(),
  register: vi.fn(),
}))

describe('AuthDialog', () => {
  const onAuthenticated = vi.fn()
  const onClose = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('submits credentials and returns the authenticated user', async () => {
    const user = userEvent.setup()
    const account = { _id: 'user-1', name: 'Riya', email: 'riya@example.com', role: 'user' }
    login.mockResolvedValue({ user: account })
    render(<AuthDialog isOpen onAuthenticated={onAuthenticated} onClose={onClose} />)

    await user.type(screen.getByLabelText('Email address'), 'riya@example.com')
    await user.type(screen.getByLabelText('Password'), 'CorrectHorse123!')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledWith(account))
    expect(login).toHaveBeenCalledWith({
      email: 'riya@example.com',
      password: 'CorrectHorse123!',
    })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('registers a regular account and directs the user to sign in', async () => {
    const user = userEvent.setup()
    register.mockResolvedValue({ user: { email: 'riya@example.com' } })
    render(<AuthDialog isOpen onAuthenticated={onAuthenticated} onClose={onClose} />)

    await user.click(screen.getByRole('tab', { name: 'Create account' }))
    await user.type(screen.getByLabelText('Full name'), 'Riya Shah')
    await user.type(screen.getByLabelText('Email address'), 'riya@example.com')
    await user.type(screen.getByLabelText('Password'), 'CorrectHorse123!')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    await screen.findByText('Your account is ready. Sign in to continue.')
    expect(register).toHaveBeenCalledWith({
      name: 'Riya Shah',
      email: 'riya@example.com',
      password: 'CorrectHorse123!',
    })
    expect(screen.getByRole('tab', { name: 'Sign in' }).getAttribute('aria-selected')).toBe('true')
    expect(onAuthenticated).not.toHaveBeenCalled()
  })

  it('shows backend authentication errors beside the form', async () => {
    const user = userEvent.setup()
    login.mockRejectedValue(new Error('Invalid email or password'))
    render(<AuthDialog isOpen onAuthenticated={onAuthenticated} onClose={onClose} />)

    await user.type(screen.getByLabelText('Email address'), 'riya@example.com')
    await user.type(screen.getByLabelText('Password'), 'Incorrect123!')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect((await screen.findByRole('alert')).textContent).toContain('Invalid email or password')
    expect(onAuthenticated).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })
})
