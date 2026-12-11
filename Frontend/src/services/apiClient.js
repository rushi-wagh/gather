const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export const apiRequest = async (path, { body, headers = {}, method = 'GET', signal } = {}) => {
  const requestHeaders = { ...headers }
  const requestOptions = {
    credentials: 'include',
    headers: requestHeaders,
    method,
  }
  if (signal) {
    requestOptions.signal = signal
  }

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
    requestOptions.body = JSON.stringify(body)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, requestOptions)
  const responseBody = await response.json()

  if (!response.ok) {
    throw new ApiError(
      responseBody.message || 'The request could not be completed.',
      response.status,
    )
  }

  return responseBody
}
