import { format, isValid, parseISO } from "date-fns"

const money = new Intl.NumberFormat("en-SG", {
  style: "currency",
  currency: "SGD",
  maximumFractionDigits: 0,
})
const compact = new Intl.NumberFormat("en-SG", {
  style: "currency",
  currency: "SGD",
  notation: "compact",
  maximumFractionDigits: 1,
})

export const fmtMoney = (n: number) => money.format(Number.isFinite(n) ? n : 0)
export const fmtCompact = (n: number) => compact.format(Number.isFinite(n) ? n : 0)

export function fmtDate(value?: string, pattern = "d MMM yyyy") {
  if (!value) return "-"
  const d = parseISO(value)
  return isValid(d) ? format(d, pattern) : value
}

export const todayISO = () => format(new Date(), "yyyy-MM-dd")

export function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?"
  )
}

export function clamp(n: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, n))
}

export function daysBetween(a: string, b: string) {
  const d = (parseISO(b).getTime() - parseISO(a).getTime()) / 86_400_000
  return Number.isFinite(d) ? Math.round(d) : 0
}

/** Unique-enough id for embedded records (kept out of components so render stays pure). */
export const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`
