import { toast } from "@/components/base/toast/toast"
import { useBookings, useInstallmentPlans, useLeases, useProperties, useRentPayments, useTenants } from "@/lib/store"
import { useBookingExt, useDeposits, useLeads, usePriceHistory } from "@/lib/store/commercial"
import { PaymentStatus, UnitStatus } from "@/types"
import type { PropertyUnit } from "@/types/properties"
import type { Booking } from "@/types/sales"
import type { Tenant } from "@/types/rentals"
import { addMonthsISO, fmtMoney, todayISO } from "./lib"

/** Changes a unit's status and keeps buyer/tenant labels consistent. */
export function setUnitStatus(unitId: string, status: UnitStatus) {
  const patch: Partial<PropertyUnit> = { status }
  if (status === UnitStatus.Available || status === UnitStatus.UnderMaintenance) {
    patch.buyerName = undefined
    patch.tenantName = undefined
  }
  useProperties.getState().update(unitId, patch)
}

export function setUnitPrice(unit: PropertyUnit, price: number, note: string) {
  if (price === unit.price) return
  useProperties.getState().update(unit.id, { price })
  usePriceHistory.getState().add({ unitId: unit.id, date: todayISO(), price, note: note || "Price update" })
}

export function unitSuffix(name: string) {
  const m = name.match(/#(\d+)-([A-Za-z0-9]+)/)
  return m ? m[2] : name
}

/* ---------------------------------------------------------------- sales */

export interface InstallmentSpec {
  downPaymentPct: number
  stages: { label: string; pct: number }[]
  firstDue: string
  gapMonths: number
}

/** Down payment + stage payments that sum to the total price. */
export function buildSchedule(total: number, spec: InstallmentSpec) {
  const down = Math.round((total * spec.downPaymentPct) / 100)
  const rows: { label: string; amount: number; dueDate: string }[] = [
    { label: "Down payment", amount: down, dueDate: spec.firstDue },
  ]
  spec.stages.forEach((s, i) => {
    rows.push({ label: s.label, amount: Math.round((total * s.pct) / 100), dueDate: addMonthsISO(spec.firstDue, spec.gapMonths * (i + 1)) })
  })
  const diff = total - rows.reduce((a, r) => a + r.amount, 0)
  rows[rows.length - 1].amount += diff
  return rows
}

export function writeSchedule(bookingId: string, rows: { amount: number; dueDate: string }[]) {
  const store = useInstallmentPlans.getState()
  store.items.filter((p) => p.bookingId === bookingId).forEach((p) => store.remove(p.id))
  rows.forEach((r, i) =>
    useInstallmentPlans.getState().add({ bookingId, installmentNo: i + 1, dueDate: r.dueDate, amount: r.amount, status: PaymentStatus.Pending }),
  )
}

export interface NewBooking {
  buyerName: string
  buyerPhone: string
  buyerEmail: string
  unit: PropertyUnit
  agentId?: string
  leadId?: string
  discount: number
  reservationFee: number
  spec: InstallmentSpec
  paymentPlan: string
}

export function createBooking(data: NewBooking): Booking {
  const total = Math.max(0, data.unit.price - data.discount)
  const down = Math.round((total * data.spec.downPaymentPct) / 100)
  const booking = useBookings.getState().add({
    buyerName: data.buyerName,
    buyerPhone: data.buyerPhone,
    buyerEmail: data.buyerEmail,
    unitName: data.unit.name,
    siteName: data.unit.siteName,
    bookingDate: todayISO(),
    totalPrice: total,
    downPayment: down,
    status: "active",
    paymentPlan: data.paymentPlan,
  })
  useBookingExt.getState().add({
    id: booking.id, unitId: data.unit.id, agentId: data.agentId, leadId: data.leadId,
    stage: "reservation", discount: data.discount, reservationFee: data.reservationFee,
  })
  writeSchedule(booking.id, buildSchedule(total, data.spec))
  useProperties.getState().update(data.unit.id, { status: UnitStatus.Booked, buyerName: data.buyerName })
  if (data.leadId) useLeads.getState().update(data.leadId, { stage: "booked" })
  toast(`Booked ${data.unit.name} for ${data.buyerName}`, { status: "success" })
  return booking
}

export function cancelBooking(booking: Booking) {
  const ext = useBookingExt.getState().items.find((e) => e.id === booking.id)
  useBookings.getState().update(booking.id, { status: "cancelled" })
  const plans = useInstallmentPlans.getState()
  plans.items
    .filter((p) => p.bookingId === booking.id && p.status !== PaymentStatus.Paid)
    .forEach((p) => plans.update(p.id, { status: PaymentStatus.Cancelled }))
  const unit = useProperties.getState().items.find((u) => u.id === ext?.unitId || u.name === booking.unitName)
  if (unit) setUnitStatus(unit.id, UnitStatus.Available)
  toast("Booking cancelled and unit released", { status: "success" })
}

export function advanceBooking(booking: Booking) {
  const ext = useBookingExt.getState()
  const e = ext.items.find((x) => x.id === booking.id)
  if (!e) return
  const unit = useProperties.getState().items.find((u) => u.id === e.unitId || u.name === booking.unitName)
  if (e.stage === "reservation") {
    ext.update(e.id, { stage: "agreement" })
    toast("Sale and Purchase Agreement signed", { status: "success" })
  } else if (e.stage === "agreement") {
    ext.update(e.id, { stage: "payment" })
    if (e.leadId) useLeads.getState().update(e.leadId, { stage: "contracted" })
    toast("Payment schedule active", { status: "success" })
  } else {
    useBookings.getState().update(booking.id, { status: "completed" })
    if (unit) useProperties.getState().update(unit.id, { status: UnitStatus.Sold })
    if (e.leadId) useLeads.getState().update(e.leadId, { stage: "handover" })
    toast("Sale completed: unit marked Sold", { status: "success" })
  }
}

export function recordInstallment(planId: string, bookingId: string, paidDate = todayISO()) {
  useInstallmentPlans.getState().update(planId, { status: PaymentStatus.Paid, paidDate })
  const remaining = useInstallmentPlans
    .getState()
    .items.filter((p) => p.bookingId === bookingId && p.status !== PaymentStatus.Paid && p.status !== PaymentStatus.Cancelled)
  toast("Payment recorded", { status: "success", description: remaining.length ? `${remaining.length} instalment(s) remaining` : "Plan fully paid" })
}

/* --------------------------------------------------------------- rentals */

export const LATE_FEE_RATE = 0.05

export function lateFee(amount: number, dueDate: string) {
  return dueDate < todayISO() ? Math.round(amount * LATE_FEE_RATE) : 0
}

export function generateRentSchedule(tenant: Tenant) {
  const store = useRentPayments.getState()
  const existing = new Set(store.items.filter((p) => p.tenantName === tenant.name).map((p) => p.month))
  const start = new Date(tenant.leaseStart)
  const end = new Date(tenant.leaseEnd)
  let created = 0
  for (let d = new Date(start.getFullYear(), start.getMonth(), 1); d <= end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const month = d.toLocaleString("en-US", { month: "short", year: "numeric" })
    if (existing.has(month)) continue
    const due = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-05`
    useRentPayments.getState().add({ tenantName: tenant.name, unitName: tenant.unitName, month, amount: tenant.monthlyRent, dueDate: due, status: PaymentStatus.Pending })
    created++
  }
  toast(created ? `Generated ${created} rent invoice(s)` : "Rent schedule already up to date", { status: created ? "success" : "information" })
}

export function terminateLease(tenant: Tenant) {
  useTenants.getState().update(tenant.id, { status: "terminated" })
  const lease = useLeases.getState().items.find((l) => l.tenantName === tenant.name && l.status !== "terminated")
  if (lease) useLeases.getState().update(lease.id, { status: "terminated" })
  const unit = useProperties.getState().items.find((u) => u.name.startsWith(tenant.unitName))
  if (unit) setUnitStatus(unit.id, UnitStatus.Available)
  const dep = useDeposits.getState().items.find((d) => d.id === tenant.id)
  if (!dep) useDeposits.getState().add({ id: tenant.id, status: "held", deductions: 0, note: "Pending move-out inspection" })
  toast(`Lease terminated for ${tenant.name}`, { status: "success", description: `Deposit ${fmtMoney(tenant.securityDeposit)} to be settled` })
}

export function renewLease(tenant: Tenant, months: number, newRent: number) {
  const newEnd = addMonthsISO(tenant.leaseEnd, months)
  useTenants.getState().update(tenant.id, { leaseEnd: newEnd, monthlyRent: newRent, status: "active" })
  const lease = useLeases.getState().items.find((l) => l.tenantName === tenant.name && l.status !== "terminated")
  if (lease) useLeases.getState().update(lease.id, { endDate: newEnd, monthlyRent: newRent, status: "active" })
  toast(`Lease renewed to ${newEnd}`, { status: "success" })
}
