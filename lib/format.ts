"use client"

/**
 * Locale-aware formatters driven by the organisation settings (Organization > Settings).
 *
 * Usage in components (re-renders when settings change):
 *
 *   const { money, date, area } = useFormat()
 *   money(1_250_000)                  // "S$1,250,000" or "$925,000" when the base currency is USD
 *   money(1_250_000, { compact: true })
 *   date("2025-03-31")                // "31 Mar 2025" (or per the chosen date format)
 *   date("2025-03-31T14:00:00", { time: true })   // shown in the configured timezone
 *   area(1050)                        // sq ft input -> "97.5 m²" in metric, "1,050 sq ft" in imperial
 *
 * Individual hooks: useFormatMoney(), useFormatDate(), useFormatArea(), useFormatWeight().
 *
 * Plain functions (formatMoney, formatDate, formatArea, formatWeight, formatLength) read the
 * current settings via getState(); use them in event handlers, CSV export, etc. In render code
 * prefer the hooks so the UI updates when a setting changes.
 *
 * Conventions: monetary seed data is stored in SGD (pass `{ from: "USD" }` for a record in
 * another currency), areas are stored in sq ft, weights in kg. Values are converted to the
 * configured base currency / unit system for display only. Nothing is mutated.
 */

import type { CurrencyCode, DateFormatKey } from "@/types/organization-ext"
import { settingsStore, useSettings, type SettingsState } from "@/lib/store/settings"

export const DATA_CURRENCY: CurrencyCode = "SGD"
const SQFT_PER_SQM = 10.7639
const LB_PER_KG = 2.20462
const FT_PER_M = 3.28084

type Snapshot = Pick<SettingsState, "baseCurrency" | "fxRates" | "units" | "timezone" | "dateFormat">

export interface MoneyOptions {
  /** Currency the amount is recorded in. Default SGD. */
  from?: CurrencyCode
  /** 1.2M / 3.4K style. */
  compact?: boolean
  /** Skip conversion and show the amount in `from`. */
  noConvert?: boolean
  /** Show the sign for positive amounts. */
  signed?: boolean
}

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  fxRates: Record<CurrencyCode, number>,
) {
  if (from === to) return amount
  return (amount / (fxRates[from] || 1)) * (fxRates[to] || 1)
}

function money(s: Snapshot, amount: number, opts: MoneyOptions = {}) {
  const from = opts.from ?? DATA_CURRENCY
  const to = opts.noConvert ? from : s.baseCurrency
  const value = convertCurrency(Number.isFinite(amount) ? amount : 0, from, to, s.fxRates)
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: to,
      notation: opts.compact ? "compact" : "standard",
      maximumFractionDigits: opts.compact ? 1 : to === "JPY" ? 0 : 2,
      minimumFractionDigits: opts.compact ? 0 : to === "JPY" ? 0 : Math.abs(value) >= 1000 ? 0 : 2,
      signDisplay: opts.signed ? "exceptZero" : "auto",
    }).format(value)
  } catch {
    return `${to} ${value.toFixed(0)}`
  }
}

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const pad = (n: number) => String(n).padStart(2, "0")

function layout(format: DateFormatKey, y: number, m: number, d: number) {
  switch (format) {
    case "dd/MM/yyyy":
      return `${pad(d)}/${pad(m)}/${y}`
    case "MM/dd/yyyy":
      return `${pad(m)}/${pad(d)}/${y}`
    case "yyyy-MM-dd":
      return `${y}-${pad(m)}-${pad(d)}`
    default:
      return `${pad(d)} ${MONTHS_SHORT[m - 1]} ${y}`
  }
}

export interface DateOptions {
  /** Append the time in the configured timezone. */
  time?: boolean
}

function date(s: Snapshot, value: string | Date | number | null | undefined, opts: DateOptions = {}) {
  if (value === null || value === undefined || value === "") return "-"
  // Plain "YYYY-MM-DD" values are calendar dates: never shift them across timezones.
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number)
    return layout(s.dateFormat, y, m, d)
  }
  const dt = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(dt.getTime())) return String(value)
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: s.timezone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(dt)
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0)
    const text = layout(s.dateFormat, get("year"), get("month"), get("day"))
    return opts.time ? `${text}, ${pad(get("hour"))}:${pad(get("minute"))}` : text
  } catch {
    return dt.toISOString().slice(0, 10)
  }
}

export interface AreaOptions {
  /** Unit the value is recorded in. Default sq ft. */
  from?: "sqft" | "sqm"
  digits?: number
}

function area(s: Snapshot, value: number, opts: AreaOptions = {}) {
  const sqft = opts.from === "sqm" ? value * SQFT_PER_SQM : value
  const digits = opts.digits ?? 1
  if (s.units === "metric") {
    return `${(sqft / SQFT_PER_SQM).toLocaleString("en", { maximumFractionDigits: digits })} m²`
  }
  return `${sqft.toLocaleString("en", { maximumFractionDigits: 0 })} sq ft`
}

function weight(s: Snapshot, kg: number) {
  return s.units === "metric"
    ? `${kg.toLocaleString("en", { maximumFractionDigits: 1 })} kg`
    : `${(kg * LB_PER_KG).toLocaleString("en", { maximumFractionDigits: 1 })} lb`
}

function length(s: Snapshot, metres: number) {
  return s.units === "metric"
    ? `${metres.toLocaleString("en", { maximumFractionDigits: 1 })} m`
    : `${(metres * FT_PER_M).toLocaleString("en", { maximumFractionDigits: 1 })} ft`
}

const snap = (): Snapshot => settingsStore.getState()

export const formatMoney = (amount: number, opts?: MoneyOptions) => money(snap(), amount, opts)
export const formatDate = (value: string | Date | number | null | undefined, opts?: DateOptions) =>
  date(snap(), value, opts)
export const formatArea = (value: number, opts?: AreaOptions) => area(snap(), value, opts)
export const formatWeight = (kg: number) => weight(snap(), kg)
export const formatLength = (metres: number) => length(snap(), metres)

/** Currency symbol / code of the configured base currency. */
export function useBaseCurrency() {
  return useSettings((s) => s.baseCurrency)
}

/** Reactive money formatter: `const money = useFormatMoney(); money(1200)`. */
export function useFormatMoney() {
  const baseCurrency = useSettings((s) => s.baseCurrency)
  const fxRates = useSettings((s) => s.fxRates)
  return (amount: number, opts?: MoneyOptions) =>
    money({ ...snap(), baseCurrency, fxRates }, amount, opts)
}

export function useFormatDate() {
  const dateFormat = useSettings((s) => s.dateFormat)
  const timezone = useSettings((s) => s.timezone)
  return (value: string | Date | number | null | undefined, opts?: DateOptions) =>
    date({ ...snap(), dateFormat, timezone }, value, opts)
}

export function useFormatArea() {
  const units = useSettings((s) => s.units)
  return (value: number, opts?: AreaOptions) => area({ ...snap(), units }, value, opts)
}

export function useFormatWeight() {
  const units = useSettings((s) => s.units)
  return (kg: number) => weight({ ...snap(), units }, kg)
}

/** All formatters in one hook. */
export function useFormat() {
  const moneyFn = useFormatMoney()
  const dateFn = useFormatDate()
  const areaFn = useFormatArea()
  const weightFn = useFormatWeight()
  const units = useSettings((s) => s.units)
  return {
    money: moneyFn,
    date: dateFn,
    area: areaFn,
    weight: weightFn,
    length: (m: number) => length({ ...snap(), units }, m),
    units,
  }
}
