import { apiRequest } from '../../../services/apiClient.js'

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
