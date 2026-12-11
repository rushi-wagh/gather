import { useCallback, useEffect, useState } from 'react'
import { getCurrentUser, logout } from '../services/authService.js'

const useAuthSession = () => {
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isCurrent = true
    getCurrentUser()
      .then(({ user: currentUser }) => {
        if (!currentUser) {
          throw new Error('The server did not return the signed-in account.')
        }
        if (isCurrent) {
          setUser(currentUser)
          setError('')
        }
      })
      .catch((requestError) => {
        if (!isCurrent) {
          return
        }
        if (requestError.status === 401) {
          setUser(null)
          setError('')
        } else {
          setError(requestError.message || 'We could not restore your sign-in.')
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [attempt])

  const authenticate = useCallback((account) => {
    setUser(account)
    setError('')
  }, [])

  const retry = useCallback(() => {
    setError('')
    setIsLoading(true)
    setAttempt((current) => current + 1)
  }, [])

  const signOut = useCallback(async () => {
    setIsLoggingOut(true)
    setError('')
    try {
      await logout()
      setUser(null)
      return true
    } catch (requestError) {
      setError(requestError.message || 'We could not sign you out.')
      return false
    } finally {
      setIsLoggingOut(false)
    }
  }, [])

  return { authenticate, error, isLoading, isLoggingOut, logout: signOut, retry, user }
}

export { useAuthSession }
