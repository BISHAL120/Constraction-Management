/** Shared number/date formatting. Currency is SGD unless an org preference says otherwise. */
export const DEFAULT_CURRENCY = "SGD"

export function formatCurrency(value: number, opts: { compact?: boolean; currency?: string } = {}) {
  const { compact = false, currency = DEFAULT_CURRENCY } = opts
  return new Intl.NumberFormat("en-SG", {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value)
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-SG").format(value)
}

export function formatPercent(value: number, digits = 0) {
  return `${value.toFixed(digits)}%`
}
