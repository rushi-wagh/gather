import { useEffect, useRef, useState } from 'react'
import Icon from '../../../components/Icon.jsx'
import { login, register } from '../services/authService.js'

const AuthDialog = ({ isOpen, onAuthenticated, onClose }) => {
  const dialogRef = useRef(null)
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', name: '', password: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && isOpen && !dialog.open) {
      dialog.showModal()
    }
  }, [isOpen])

  if (!isOpen) {
    return null
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setForm((current) => ({ ...current, password: '' }))
    setError('')
    setNotice('')
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setIsSubmitting(true)

    try {
      if (mode === 'register') {
        const result = await register({
          name: form.name,
          email: form.email,
          password: form.password,
        })
        if (!result.user) {
          throw new Error('The server did not return the new account.')
        }
        setMode('login')
        setForm((current) => ({ ...current, password: '' }))
        setNotice('Your account is ready. Sign in to continue.')
        return
      }

      const result = await login({ email: form.email, password: form.password })
      if (!result.user) {
        throw new Error('The server did not return the signed-in account.')
      }
      onAuthenticated(result.user)
      closeDialog()
    } catch (requestError) {
      setError(requestError.message || 'We could not complete that request.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const closeDialog = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close()
    }
    onClose()
  }

  return (
    <dialog
      aria-labelledby="auth-title"
      className="auth-dialog"
      onCancel={(event) => {
        event.preventDefault()
        closeDialog()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeDialog()
        }
      }}
      ref={dialogRef}
    >
      <div className="auth-dialog-inner">
        <button
          aria-label="Close sign in dialog"
          className="auth-close glass-panel"
          onClick={closeDialog}
          type="button"
        >
          <span aria-hidden="true">×</span>
        </button>
        <div className="auth-brand brand-mark">
          <span className="brand-symbol"><Icon className="h-4 w-4" name="sparkle" /></span>
          <span>gather<span className="brand-period">.</span></span>
        </div>
        <p className="section-eyebrow mt-6">GOOD TO SEE YOU</p>
        <h2 className="auth-title mt-2" id="auth-title">
          {mode === 'login' ? 'Come on in.' : 'Make yourself at home.'}
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink/65">
          {mode === 'login'
            ? 'Sign in to find your people and your next great plan.'
            : 'Create an account to start making plans worth keeping.'}
        </p>

        <div aria-label="Account options" className="auth-tabs mt-6" role="tablist">
          <button
            aria-selected={mode === 'login'}
            className="auth-tab"
            disabled={isSubmitting}
            onClick={() => switchMode('login')}
            role="tab"
            type="button"
          >
            Sign in
          </button>
          <button
            aria-selected={mode === 'register'}
            className="auth-tab"
            disabled={isSubmitting}
            onClick={() => switchMode('register')}
            role="tab"
            type="button"
          >
            Create account
          </button>
        </div>

        {notice && <p className="auth-notice" role="status">{notice}</p>}
        {error && <p className="auth-error" role="alert">{error}</p>}

        <form className="auth-form mt-5" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="auth-field">
              <span>Full name</span>
              <input
                autoComplete="name"
                disabled={isSubmitting}
                maxLength="100"
                name="name"
                onChange={handleChange}
                required
                value={form.name}
              />
            </label>
          )}
          <label className="auth-field">
            <span>Email address</span>
            <input
              autoComplete="email"
              disabled={isSubmitting}
              maxLength="254"
              name="email"
              onChange={handleChange}
              required
              type="email"
              value={form.email}
            />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <input
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              disabled={isSubmitting}
              minLength={mode === 'register' ? 8 : undefined}
              aria-describedby={mode === 'register' ? 'password-help' : undefined}
              aria-label="Password"
              name="password"
              onChange={handleChange}
              required
              type="password"
              value={form.password}
            />
            {mode === 'register' && <small id="password-help">Use at least 8 characters.</small>}
          </label>
          <button className="button-primary auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting
              ? 'Please wait…'
              : mode === 'login' ? 'Sign in' : 'Create account'}
            <Icon className="h-4 w-4" name="arrow" />
          </button>
        </form>

        <p className="auth-disclaimer">
          Your password is sent securely and never stored in this browser.
        </p>
      </div>
    </dialog>
  )
}

export default AuthDialog
