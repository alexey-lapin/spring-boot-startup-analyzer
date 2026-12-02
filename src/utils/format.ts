const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 })
const ms = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })
const percent = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 })

/** Duration column value, e.g. `1,234.567`. */
export const formatNumber = (value: number) => number.format(value)

/** Human-readable duration, e.g. `1,234.57 ms`. */
export const formatMs = (value: number) => `${ms.format(value)} ms`

/** Share of a whole, e.g. `12.3%`; non-finite values (division by zero) render as `0%`. */
export const formatPercent = (value: number) => percent.format(Number.isFinite(value) ? value : 0)
