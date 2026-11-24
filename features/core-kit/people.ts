import { addDays, format, parse, parseISO } from "date-fns"
import type { ChipColor } from "@/components/base/badges/chip"
import type { AttendanceRecord } from "@/types/core-ext"
import type { Certification, Worker } from "@/types/workers"
import { daysBetween, todayISO } from "./format"

export type CertState = "valid" | "expiring" | "expired"

export function certState(expiryDate: string): { state: CertState; days: number } {
  const days = daysBetween(todayISO(), expiryDate)
  return { state: days < 0 ? "expired" : days <= 90 ? "expiring" : "valid", days }
}

export const certColor: Record<CertState, ChipColor> = { valid: "lime", expiring: "yellow", expired: "rose" }

export function certLabel(expiryDate: string) {
  const { state, days } = certState(expiryDate)
  if (state === "expired") return `Expired ${Math.abs(days)}d ago`
  if (state === "expiring") return `Expires in ${days}d`
  return "Valid"
}

export const renewedExpiry = (cert: Certification) => format(addDays(parseISO(cert.expiryDate), 365), "yyyy-MM-dd")

export const workerStatusColor: Record<Worker["status"], ChipColor> = {
  available: "lime",
  assigned: "blue",
  "on-leave": "yellow",
  inactive: "neutral",
}

/** Present = 1 day, half = 0.5. Overtime hours are summed. */
export function attendanceTotals(records: AttendanceRecord[]) {
  let days = 0
  let overtime = 0
  let absent = 0
  let leave = 0
  for (const r of records) {
    if (r.status === "present") days += 1
    else if (r.status === "half") days += 0.5
    else if (r.status === "absent") absent += 1
    else if (r.status === "leave") leave += 1
    overtime += r.overtimeHours
  }
  return { days, overtime, absent, leave }
}

/** Overtime is paid at 1.5x the hourly rate (daily wage over 8 hours). */
export const overtimePay = (dailyWage: number, hours: number) => Math.round((dailyWage / 8) * 1.5 * hours)

export const monthKey = (d: Date) => format(d, "yyyy-MM")
export const monthLabel = (key: string) => format(parseISO(`${key}-01`), "MMM yyyy")

/** "Mar 2025" -> "2025-03". */
export const labelToKey = (label: string) => format(parse(label, "MMM yyyy", new Date(2000, 0, 1)), "yyyy-MM")
