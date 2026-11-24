import { format, parseISO, differenceInCalendarDays, isValid } from "date-fns"

const money = new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD", maximumFractionDigits: 0 })
const moneyExact = new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD", minimumFractionDigits: 2 })
const compact = new Intl.NumberFormat("en-SG", { notation: "compact", maximumFractionDigits: 1 })
const num = new Intl.NumberFormat("en-SG", { maximumFractionDigits: 2 })

export const fmtMoney = (n: number) => money.format(n || 0)
export const fmtMoneyExact = (n: number) => moneyExact.format(n || 0)
export const fmtCompact = (n: number) => `S$${compact.format(n || 0)}`
export const fmtNum = (n: number) => num.format(n || 0)
export const fmtPct = (n: number) => `${Math.round(n)}%`

export function fmtDate(s?: string) {
  if (!s) return "-"
  const d = parseISO(s)
  return isValid(d) ? format(d, "d MMM yyyy") : s
}

export const todayISO = () => format(new Date(), "yyyy-MM-dd")

export function daysUntil(s?: string, from: string = todayISO()) {
  if (!s) return Infinity
  return differenceInCalendarDays(parseISO(s), parseISO(from))
}

export function addDaysISO(s: string, n: number) {
  const d = parseISO(s)
  d.setDate(d.getDate() + n)
  return format(d, "yyyy-MM-dd")
}

export const monthKey = (s: string) => s.slice(0, 7)
export const monthLabel = (k: string) => format(parseISO(`${k}-01`), "MMM yy")

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("")

export const includesText = (haystack: (string | undefined)[], q: string) => {
  const needle = q.trim().toLowerCase()
  return !needle || haystack.some((h) => h?.toLowerCase().includes(needle))
}

export function downloadText(filename: string, text: string, mime = "text/plain") {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
