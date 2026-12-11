import { apiRequest } from '../../../services/apiClient.js'

export const getCurrentUser = (options = {}) => apiRequest('/auth/me', options)

export const register = (credentials, options = {}) => apiRequest('/auth/register', {
  body: credentials,
  method: 'POST',
  ...options,
})

export const login = (credentials, options = {}) => apiRequest('/auth/login', {
  body: credentials,
  method: 'POST',
  ...options,
})

export const logout = (options = {}) => apiRequest('/auth/logout', {
  method: 'POST',
  ...options,
})
