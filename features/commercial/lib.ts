import { addMonths, format, isValid, parseISO } from "date-fns"
import { CalendarDate } from "@internationalized/date"
import { PaymentStatus } from "@/types"
import type { ChipColor } from "@/components/base/badges/chip"

export const todayISO = () => format(new Date(), "yyyy-MM-dd")

const money = new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD", maximumFractionDigits: 0 })
const moneyCompact = new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD", notation: "compact", maximumFractionDigits: 1 })
export const fmtMoney = (n: number) => money.format(n || 0)
export const fmtMoneyCompact = (n: number) => moneyCompact.format(n || 0)

export function fmtDate(iso?: string, pattern = "d MMM yyyy") {
  if (!iso) return "-"
  const d = parseISO(iso)
  return isValid(d) ? format(d, pattern) : iso
}

export const addMonthsISO = (iso: string, n: number) => format(addMonths(parseISO(iso), n), "yyyy-MM-dd")

export function toCalendarDate(iso?: string | null): CalendarDate | null {
  if (!iso) return null
  const [y, m, d] = iso.split("-").map(Number)
  if (!y || !m || !d) return null
  return new CalendarDate(y, m, d)
}
export const fromCalendarDate = (d: CalendarDate | null) =>
  d ? `${String(d.year).padStart(4, "0")}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}` : ""

/** Pending installments past their due date are shown as Overdue. */
export function effectiveStatus(status: PaymentStatus, dueDate: string): PaymentStatus {
  if ((status === PaymentStatus.Pending || status === PaymentStatus.Partial) && dueDate < todayISO()) {
    return PaymentStatus.Overdue
  }
  return status
}

export function statusColor(label: string): ChipColor {
  switch (label.toLowerCase()) {
    case "paid": case "active": case "available": case "completed": case "resolved": case "approved":
    case "pass": case "won": case "refunded": case "done":
      return "lime"
    case "overdue": case "cancelled": case "terminated": case "rejected": case "fail": case "lost": case "high":
      return "rose"
    case "pending": case "partial": case "expiring": case "booked": case "reserved": case "medium":
    case "screening": case "assigned": case "in-progress": case "partial-refund":
      return "yellow"
    case "sold": case "rented": case "inactive": case "low":
      return "blue"
    case "under maintenance":
      return "orange"
    default:
      return "neutral"
  }
}

export function csvEscape(v: unknown) {
  const s = String(v ?? "")
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
export function toCsv(rows: unknown[][]) {
  return rows.map((r) => r.map(csvEscape).join(",")).join("\n")
}
export function downloadCsv(filename: string, rows: unknown[][]) {
  const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ",") { row.push(cell); cell = "" }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++
      row.push(cell); cell = ""
      if (row.some((x) => x.trim())) rows.push(row)
      row = []
    } else cell += c
  }
  row.push(cell)
  if (row.some((x) => x.trim())) rows.push(row)
  return rows
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")
}

/** Opens a print-friendly window with the given body HTML. */
export function printHtml(title: string, bodyHtml: string) {
  const w = window.open("", "_blank", "width=820,height=900")
  if (!w) return false
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>
    body{font-family:Inter,system-ui,sans-serif;color:#111;margin:40px;line-height:1.5}
    h1{font-size:22px;margin:0 0 4px}h2{font-size:14px;margin:24px 0 8px;text-transform:uppercase;letter-spacing:.04em;color:#555}
    table{width:100%;border-collapse:collapse;font-size:13px}td,th{padding:8px;border-bottom:1px solid #ddd;text-align:left}
    .r{text-align:right}.muted{color:#666;font-size:12px}.total td{font-weight:700;border-top:2px solid #111}
  </style></head><body>${bodyHtml}</body></html>`)
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 250)
  return true
}
export const esc = (s: string | number) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string)

import { UnitStatus } from "@/types"
export const unitLabel = (s: UnitStatus) => (s === UnitStatus.Booked ? "Reserved" : s)
export const UNIT_STATUSES = [UnitStatus.Available, UnitStatus.Booked, UnitStatus.Sold, UnitStatus.Rented, UnitStatus.UnderMaintenance]

export const unitColor = (s: UnitStatus): ChipColor =>
  ({ [UnitStatus.Available]: "lime", [UnitStatus.Booked]: "yellow", [UnitStatus.Sold]: "blue", [UnitStatus.Rented]: "purple", [UnitStatus.UnderMaintenance]: "orange" } as Record<UnitStatus, ChipColor>)[s]
