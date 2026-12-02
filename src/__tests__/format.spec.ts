import { describe, expect, it } from 'vitest'
import { formatMs, formatNumber, formatPercent } from '@/utils/format'

describe('formatters', () => {
  it('formats durations', () => {
    expect(formatMs(1234.5678)).toBe(`${(1234.57).toLocaleString()} ms`)
    expect(formatNumber(0.1234)).toBe((0.123).toLocaleString())
  })

  it('treats non-finite shares as zero', () => {
    expect(formatPercent(Number.NaN)).toBe(formatPercent(0))
    expect(formatPercent(Infinity)).toBe(formatPercent(0))
  })
})
