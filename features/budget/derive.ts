import { addMonths, differenceInCalendarDays, format, parseISO, startOfMonth } from "date-fns"
import type { BudgetAllocation } from "@/types/budget"
import type { BillingX, ExpenseX, InvoicePayment } from "@/types/ops-ext"
import { SEED_EXPENSE_IDS } from "@/lib/store/ops"
import { daysUntil, todayISO } from "@/features/ops-kit/format"

/** Expenses at or above this amount need an approver before they count. */
export const APPROVAL_THRESHOLD = 10000

export const isCounted = (e: ExpenseX) => e.status !== "rejected" && e.status !== "pending"

export type AllocationRow = BudgetAllocation & { id: string; actual: number; remainingNow: number; utilizationNow: number }

export function allocationRows(allocs: (BudgetAllocation & { id: string })[], expenses: ExpenseX[]): AllocationRow[] {
  return allocs.map((a) => {
    const extra = expenses.filter((e) => e.siteName === a.siteName && !SEED_EXPENSE_IDS.has(e.id) && isCounted(e)).reduce((s, e) => s + e.amount, 0)
    const actual = a.spent + extra
    return { ...a, actual, remainingNow: a.budget - actual, utilizationNow: a.budget ? (actual / a.budget) * 100 : 0 }
  })
}

export const paidOn = (payments: InvoicePayment[], invoiceId: string) => payments.filter((p) => p.invoiceId === invoiceId).reduce((s, p) => s + p.amount, 0)
export const retentionOf = (b: BillingX) => Math.round(b.amount * ((b.retentionPct ?? 0) / 100))
export const netPayable = (b: BillingX) => b.amount - retentionOf(b)
export const balanceOf = (b: BillingX, payments: InvoicePayment[]) => Math.max(0, netPayable(b) - paidOn(payments, b.id))

export type InvoiceState = "paid" | "partial" | "overdue" | "pending" | "cancelled"
export function invoiceState(b: BillingX, payments: InvoicePayment[], asOf = todayISO()): InvoiceState {
  if (b.status === "Cancelled") return "cancelled"
  const paid = paidOn(payments, b.id)
  const bal = netPayable(b) - paid
  if (bal <= 0) return "paid"
  if (daysUntil(b.dueDate, asOf) < 0) return "overdue"
  return paid > 0 ? "partial" : "pending"
}

export const BUCKETS = ["Current", "1-30", "31-60", "61-90", "90+"] as const
export function bucketOf(dueDate: string, asOf: string) {
  const late = -daysUntil(dueDate, asOf)
  if (late <= 0) return 0
  if (late <= 30) return 1
  if (late <= 60) return 2
  if (late <= 90) return 3
  return 4
}

/** Smooth S shape: share of total reached at t in [0,1]. */
export const sCurve = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return (1 - Math.cos(Math.PI * c)) / 2
}

export function monthRange(start: string, end: string) {
  const out: string[] = []
  let d = startOfMonth(parseISO(start))
  const last = startOfMonth(parseISO(end))
  while (d <= last && out.length < 60) {
    out.push(format(d, "yyyy-MM"))
    d = addMonths(d, 1)
  }
  return out
}

export function elapsed(start: string, end: string, now = todayISO()) {
  const total = Math.max(1, differenceInCalendarDays(parseISO(end), parseISO(start)))
  return Math.min(1, Math.max(0, differenceInCalendarDays(parseISO(now), parseISO(start)) / total))
}
