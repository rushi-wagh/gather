const CURRENCY = import.meta.env.VITE_CURRENCY || 'USD'

export const formatEventDate = (startsAt) => new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
}).format(new Date(startsAt))

export const formatEventTime = (startsAt) => new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
}).format(new Date(startsAt))

export const formatTicketPrice = (price) => {
  if (price === 0) {
    return 'Free'
  }

  return new Intl.NumberFormat(undefined, {
    currency: CURRENCY,
    maximumFractionDigits: 2,
    style: 'currency',
  }).format(price)
}
