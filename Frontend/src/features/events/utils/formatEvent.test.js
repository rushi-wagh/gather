import { describe, expect, it } from 'vitest'
import { formatTicketPrice } from './formatEvent.js'

describe('formatTicketPrice', () => {
  it('formats prices in Indian rupees with Indian digit grouping', () => {
    expect(formatTicketPrice(123456.5)).toBe('₹1,23,456.50')
  })
})
