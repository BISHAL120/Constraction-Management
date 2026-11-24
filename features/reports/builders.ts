import { PaymentStatus, UnitStatus } from "@/types"
import type { ReportFilters } from "@/types/organization-ext"
import type { Project, ProjectTask } from "@/types/projects"
import type { Site } from "@/types/sites"
import type { Expense, BillingRecord, BudgetAllocation } from "@/types/budget"
import type { Vendor, VendorContract, VendorPayment } from "@/types/vendors"
import type { Booking, InstallmentPlan } from "@/types/sales"
import type { PropertyUnit } from "@/types/properties"
import type { LeaseAgreement, RentPayment, Tenant } from "@/types/rentals"
import type { PayrollRecord, Worker } from "@/types/workers"
import type { Material } from "@/types/materials"

export type { ProjectTask }

export interface Sources {
  sites: Site[]
  projects: Project[]
  expenses: Expense[]
  billing: BillingRecord[]
  allocations: BudgetAllocation[]
  vendorPayments: VendorPayment[]
  contracts: VendorContract[]
  vendors: Vendor[]
  bookings: Booking[]
  installments: InstallmentPlan[]
  properties: PropertyUnit[]
  tenants: Tenant[]
  leases: LeaseAgreement[]
  rentPayments: RentPayment[]
  payroll: PayrollRecord[]
  workers: Worker[]
  materials: Material[]
}

export type ColumnKind = "text" | "money" | "number" | "percent" | "date"
export interface ReportColumn {
  key: string
  label: string
  kind?: ColumnKind
}
export type Row = Record<string, string | number>

export interface ChartSpec {
  kind: "bar" | "line" | "area" | "pie"
  data: Row[]
  xKey: string
  series: { key: string; label: string; money?: boolean; percent?: boolean }[]
  stacked?: boolean
}

export interface Kpi {
  label: string
  value: number | string
  kind: ColumnKind
}

export interface ReportResult {
  kpis: Kpi[]
  chart: ChartSpec
  columns: ReportColumn[]
  rows: Row[]
  note?: string
}

export interface BuildContext {
  filters: ReportFilters
  /** Converts a stored (SGD) amount to the display currency. */
  fx: (n: number) => number
  today: string
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const day = (s?: string) => (s ?? "").slice(0, 10)
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0)
const round = (n: number) => Math.round(n * 100) / 100
const short = (s: string, n = 16) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

function inRange(date: string | undefined, f: ReportFilters) {
  const d = day(date)
  if (!d) return true
  if (f.from && d < f.from) return false
  if (f.to && d > f.to) return false
  return true
}
const siteOk = (name: string | undefined, f: ReportFilters) => !f.site || name === f.site
const projectOk = (name: string | undefined, f: ReportFilters) => !f.project || name === f.project

function monthKey(date: string) {
  return day(date).slice(0, 7)
}
function monthLabel(key: string) {
  const [y, m] = key.split("-")
  return `${MONTHS[Number(m) - 1]} ${y}`
}
/** "Mar 2025" -> "2025-03" */
function keyFromLabel(label: string) {
  const [m, y] = label.split(" ")
  const i = MONTHS.indexOf(m)
  return i >= 0 && y ? `${y}-${String(i + 1).padStart(2, "0")}` : ""
}
const daysBetween = (a: string, b: string) => Math.round((new Date(a).getTime() - new Date(b).getTime()) / 86_400_000)
const sameName = (a: string, b: string) => {
  const x = a.toLowerCase()
  const y = b.toLowerCase()
  return x === y || x.includes(y) || y.includes(x)
}

/* ------------------------------------------------------------------ builders */

function projectStatus(s: Sources, c: BuildContext): ReportResult {
  const f = c.filters
  const list = s.projects.filter(
    (p) =>
      siteOk(p.siteName, f) &&
      projectOk(p.name, f) &&
      (!f.from || day(p.expectedEndDate) >= f.from) &&
      (!f.to || day(p.startDate) <= f.to),
  )
  const budget = sum(list.map((p) => p.budget))
  const spent = sum(list.map((p) => p.spent))
  return {
    kpis: [
      { label: "Projects", value: list.length, kind: "number" },
      { label: "Average progress", value: list.length ? Math.round(sum(list.map((p) => p.progress)) / list.length) : 0, kind: "percent" },
      { label: "Total budget", value: c.fx(budget), kind: "money" },
      { label: "Budget used", value: pct(spent, budget), kind: "percent" },
    ],
    chart: {
      kind: "bar",
      xKey: "name",
      data: list.slice(0, 12).map((p) => ({
        name: short(p.name, 14),
        progress: p.progress,
        used: pct(p.spent, p.budget),
      })),
      series: [
        { key: "progress", label: "Progress %", percent: true },
        { key: "used", label: "Budget used %", percent: true },
      ],
    },
    columns: [
      { key: "project", label: "Project" },
      { key: "site", label: "Site" },
      { key: "status", label: "Status" },
      { key: "progress", label: "Progress", kind: "percent" },
      { key: "budget", label: "Budget", kind: "money" },
      { key: "spent", label: "Spent", kind: "money" },
      { key: "variance", label: "Remaining", kind: "money" },
      { key: "start", label: "Start", kind: "date" },
      { key: "due", label: "Due", kind: "date" },
    ],
    rows: list.map((p) => ({
      project: p.name,
      site: p.siteName,
      status: p.status,
      progress: p.progress,
      budget: c.fx(p.budget),
      spent: c.fx(p.spent),
      variance: c.fx(p.budget - p.spent),
      start: p.startDate,
      due: p.expectedEndDate,
    })),
  }
}

function budgetVsActual(s: Sources, c: BuildContext): ReportResult {
  const f = c.filters
  const list = s.allocations.filter((a) => siteOk(a.siteName, f))
  const rows = list.map((a) => {
    const period = sum(s.expenses.filter((e) => e.siteName === a.siteName && inRange(e.date, f)).map((e) => e.amount))
    return {
      site: a.siteName,
      budget: c.fx(a.budget),
      actual: c.fx(a.spent),
      variance: c.fx(a.budget - a.spent),
      utilization: pct(a.spent, a.budget),
      period: c.fx(period),
    }
  })
  const budget = sum(list.map((a) => a.budget))
  const spent = sum(list.map((a) => a.spent))
  return {
    kpis: [
      { label: "Total budget", value: c.fx(budget), kind: "money" },
      { label: "Actual spend", value: c.fx(spent), kind: "money" },
      { label: "Remaining", value: c.fx(budget - spent), kind: "money" },
      { label: "Utilisation", value: pct(spent, budget), kind: "percent" },
    ],
    chart: {
      kind: "bar",
      xKey: "name",
      data: rows.map((r) => ({ name: short(r.site, 14), budget: r.budget, actual: r.actual })),
      series: [
        { key: "budget", label: "Budget", money: true },
        { key: "actual", label: "Actual", money: true },
      ],
    },
    columns: [
      { key: "site", label: "Site" },
      { key: "budget", label: "Budget", kind: "money" },
      { key: "actual", label: "Actual", kind: "money" },
      { key: "variance", label: "Variance", kind: "money" },
      { key: "utilization", label: "Utilisation", kind: "percent" },
      { key: "period", label: "Expenses in period", kind: "money" },
    ],
    rows,
  }
}

function cashFlow(s: Sources, c: BuildContext): ReportResult {
  const f = c.filters
  const inflow = new Map<string, number>()
  const outflow = new Map<string, number>()
  const add = (m: Map<string, number>, key: string, v: number) => key && m.set(key, (m.get(key) ?? 0) + v)

  s.billing
    .filter((b) => b.status === PaymentStatus.Paid && siteOk(b.siteName, f) && inRange(b.issuedDate, f))
    .forEach((b) => add(inflow, monthKey(b.issuedDate), b.amount))
  if (!f.site) {
    s.rentPayments
      .filter((r) => r.status === PaymentStatus.Paid && r.paidDate && inRange(r.paidDate, f))
      .forEach((r) => add(inflow, monthKey(r.paidDate!), r.amount))
    s.installments
      .filter((i) => i.status === PaymentStatus.Paid && i.paidDate && inRange(i.paidDate, f))
      .forEach((i) => add(inflow, monthKey(i.paidDate!), i.amount))
    s.vendorPayments
      .filter((p) => p.status === PaymentStatus.Paid && p.paidDate && inRange(p.paidDate, f))
      .forEach((p) => add(outflow, monthKey(p.paidDate!), p.amount))
    s.payroll
      .filter((p) => p.status === PaymentStatus.Paid)
      .forEach((p) => {
        const k = keyFromLabel(p.month)
        if (k && inRange(`${k}-15`, f)) add(outflow, k, p.totalPay)
      })
  }
  s.expenses
    .filter((e) => siteOk(e.siteName, f) && inRange(e.date, f))
    .forEach((e) => add(outflow, monthKey(e.date), e.amount))

  const keys = Array.from(new Set([...inflow.keys(), ...outflow.keys()])).sort()
  let cumulative = 0
  const rows = keys.map((k) => {
    const i = inflow.get(k) ?? 0
    const o = outflow.get(k) ?? 0
    cumulative += i - o
    return { month: monthLabel(k), inflow: c.fx(i), outflow: c.fx(o), net: c.fx(i - o), cumulative: c.fx(cumulative) }
  })
  const totalIn = sum(Array.from(inflow.values()))
  const totalOut = sum(Array.from(outflow.values()))
  return {
    kpis: [
      { label: "Cash in", value: c.fx(totalIn), kind: "money" },
      { label: "Cash out", value: c.fx(totalOut), kind: "money" },
      { label: "Net cash flow", value: c.fx(totalIn - totalOut), kind: "money" },
      { label: "Months covered", value: rows.length, kind: "number" },
    ],
    chart: {
      kind: "bar",
      xKey: "month",
      data: rows,
      series: [
        { key: "inflow", label: "Cash in", money: true },
        { key: "outflow", label: "Cash out", money: true },
      ],
    },
    columns: [
      { key: "month", label: "Month" },
      { key: "inflow", label: "Cash in", kind: "money" },
      { key: "outflow", label: "Cash out", kind: "money" },
      { key: "net", label: "Net", kind: "money" },
      { key: "cumulative", label: "Cumulative", kind: "money" },
    ],
    rows,
    note: f.site ? "Rent, instalments, vendor payments and payroll are not tracked per site, so they are left out when a site is selected." : undefined,
  }
}

const BUCKETS = ["Not yet due", "1-30 days", "31-60 days", "61-90 days", "90+ days"]
const bucketOf = (daysOver: number) => (daysOver <= 0 ? 0 : daysOver <= 30 ? 1 : daysOver <= 60 ? 2 : daysOver <= 90 ? 3 : 4)

export function ageingAsOf(s: Sources, f: ReportFilters, today: string) {
  if (f.to) return f.to
  const dates = [
    ...s.billing.map((b) => b.issuedDate),
    ...s.vendorPayments.map((p) => p.paidDate ?? ""),
    ...s.rentPayments.map((r) => r.paidDate ?? ""),
    ...s.installments.map((i) => i.paidDate ?? ""),
    ...s.expenses.map((e) => e.date),
  ].filter(Boolean)
  const latest = dates.sort().at(-1) ?? today
  return latest < today ? latest : today
}

function ageing(s: Sources, c: BuildContext): ReportResult {
  const f = c.filters
  const asOf = ageingAsOf(s, f, c.today)
  type Item = { type: "Receivable" | "Payable"; party: string; ref: string; due: string; amount: number }
  const items: Item[] = [
    ...s.billing
      .filter((b) => b.status !== PaymentStatus.Paid && b.status !== PaymentStatus.Cancelled)
      .map((b) => ({ type: "Receivable" as const, party: b.clientName, ref: b.id, due: b.dueDate, amount: b.amount })),
    ...s.rentPayments
      .filter((r) => r.status !== PaymentStatus.Paid && r.status !== PaymentStatus.Cancelled)
      .map((r) => ({ type: "Receivable" as const, party: r.tenantName, ref: `Rent ${r.month}`, due: r.dueDate, amount: r.amount })),
    ...s.installments
      .filter((i) => i.status !== PaymentStatus.Paid && i.status !== PaymentStatus.Cancelled)
      .map((i) => ({ type: "Receivable" as const, party: `Booking ${i.bookingId}`, ref: `Instalment ${i.installmentNo}`, due: i.dueDate, amount: i.amount })),
    ...s.vendorPayments
      .filter((p) => p.status !== PaymentStatus.Paid && p.status !== PaymentStatus.Cancelled)
      .map((p) => ({ type: "Payable" as const, party: p.vendorName, ref: p.invoiceNo, due: p.dueDate, amount: p.amount })),
  ].filter((i) => !f.from || i.due >= f.from)

  const rows = items
    .map((i) => {
      const over = daysBetween(asOf, i.due)
      return { type: i.type, party: i.party, ref: i.ref, due: i.due, days: Math.max(over, 0), bucket: BUCKETS[bucketOf(over)], amount: c.fx(i.amount), _b: bucketOf(over) }
    })
    .sort((a, b) => b.days - a.days)

  const chartData = BUCKETS.map((name, idx) => ({
    name,
    receivable: round(sum(rows.filter((r) => r._b === idx && r.type === "Receivable").map((r) => r.amount))),
    payable: round(sum(rows.filter((r) => r._b === idx && r.type === "Payable").map((r) => r.amount))),
  }))
  const rec = sum(rows.filter((r) => r.type === "Receivable").map((r) => r.amount))
  const pay = sum(rows.filter((r) => r.type === "Payable").map((r) => r.amount))
  const overdue = sum(rows.filter((r) => r._b > 0).map((r) => r.amount))
  return {
    kpis: [
      { label: "Receivables", value: rec, kind: "money" },
      { label: "Payables", value: pay, kind: "money" },
      { label: "Overdue total", value: overdue, kind: "money" },
      { label: "Open items", value: rows.length, kind: "number" },
    ],
    chart: {
      kind: "bar",
      xKey: "name",
      data: chartData,
      series: [
        { key: "receivable", label: "Receivables", money: true },
        { key: "payable", label: "Payables", money: true },
      ],
    },
    columns: [
      { key: "type", label: "Type" },
      { key: "party", label: "Party" },
      { key: "ref", label: "Reference" },
      { key: "due", label: "Due", kind: "date" },
      { key: "days", label: "Days overdue", kind: "number" },
      { key: "bucket", label: "Bucket" },
      { key: "amount", label: "Amount", kind: "money" },
    ],
    rows: rows.map(({ _b, ...r }) => (void _b, r)),
    note: `Aged as of ${asOf}. Set the "To" date to age at another date.`,
  }
}

function salesPerformance(s: Sources, c: BuildContext): ReportResult {
  const f = c.filters
  const list = s.bookings.filter((b) => siteOk(b.siteName, f) && inRange(b.bookingDate, f))
  const paidByBooking = (id: string) =>
    sum(s.installments.filter((i) => i.bookingId === id && i.status === PaymentStatus.Paid).map((i) => i.amount))
  const rows = list.map((b) => {
    const collected = b.downPayment + paidByBooking(b.id)
    return {
      booking: b.id,
      buyer: b.buyerName,
      unit: b.unitName,
      site: b.siteName,
      date: b.bookingDate,
      price: c.fx(b.totalPrice),
      collected: c.fx(collected),
      outstanding: c.fx(Math.max(b.totalPrice - collected, 0)),
      status: b.status,
    }
  })
  const monthly = new Map<string, number>()
  list.forEach((b) => monthly.set(monthKey(b.bookingDate), (monthly.get(monthKey(b.bookingDate)) ?? 0) + b.totalPrice))
  const value = sum(list.map((b) => b.totalPrice))
  const collected = sum(rows.map((r) => r.collected))
  const sold = s.properties.filter((p) => p.status === UnitStatus.Sold || p.status === UnitStatus.Booked).length
  return {
    kpis: [
      { label: "Bookings", value: list.length, kind: "number" },
      { label: "Booked value", value: c.fx(value), kind: "money" },
      { label: "Collected", value: collected, kind: "money" },
      { label: "Units sold or booked", value: pct(sold, s.properties.length), kind: "percent" },
    ],
    chart: {
      kind: "bar",
      xKey: "month",
      data: Array.from(monthly.entries())
        .sort()
        .map(([k, v]) => ({ month: monthLabel(k), value: c.fx(v) })),
      series: [{ key: "value", label: "Booked value", money: true }],
    },
    columns: [
      { key: "booking", label: "Booking" },
      { key: "buyer", label: "Buyer" },
      { key: "unit", label: "Unit" },
      { key: "site", label: "Site" },
      { key: "date", label: "Date", kind: "date" },
      { key: "price", label: "Price", kind: "money" },
      { key: "collected", label: "Collected", kind: "money" },
      { key: "outstanding", label: "Outstanding", kind: "money" },
      { key: "status", label: "Status" },
    ],
    rows,
  }
}

function occupancy(s: Sources, c: BuildContext): ReportResult {
  const f = c.filters
  const units = s.properties.filter((p) => siteOk(p.siteName, f))
  const statuses = Object.values(UnitStatus)
  const leases = s.leases.filter((l) => siteOk(l.siteName, f))
  const rows = leases.map((l) => {
    const pays = s.rentPayments.filter((r) => r.tenantName === l.tenantName)
    const collected = sum(pays.filter((r) => r.status === PaymentStatus.Paid).map((r) => r.amount))
    const open = sum(pays.filter((r) => r.status !== PaymentStatus.Paid && r.status !== PaymentStatus.Cancelled).map((r) => r.amount))
    return {
      tenant: l.tenantName,
      unit: l.unitName,
      site: l.siteName,
      end: l.endDate,
      rent: c.fx(l.monthlyRent),
      collected: c.fx(collected),
      outstanding: c.fx(open),
      status: l.status,
    }
  })
  const rented = units.filter((u) => u.status === UnitStatus.Rented).length
  const active = leases.filter((l) => l.status === "active")
  const soon = active.filter((l) => daysBetween(l.endDate, c.today) <= 90).length
  const collected = sum(rows.map((r) => r.collected))
  const open = sum(rows.map((r) => r.outstanding))
  return {
    kpis: [
      { label: "Occupancy", value: pct(rented, units.length), kind: "percent" },
      { label: "Monthly rent roll", value: c.fx(sum(active.map((l) => l.monthlyRent))), kind: "money" },
      { label: "Rent collected", value: pct(collected, collected + open), kind: "percent" },
      { label: "Leases ending in 90 days", value: soon, kind: "number" },
    ],
    chart: {
      kind: "pie",
      xKey: "status",
      data: statuses.map((st) => ({ status: st, units: units.filter((u) => u.status === st).length })).filter((d) => d.units > 0),
      series: [{ key: "units", label: "Units" }],
    },
    columns: [
      { key: "tenant", label: "Tenant" },
      { key: "unit", label: "Unit" },
      { key: "site", label: "Site" },
      { key: "end", label: "Lease ends", kind: "date" },
      { key: "rent", label: "Monthly rent", kind: "money" },
      { key: "collected", label: "Collected", kind: "money" },
      { key: "outstanding", label: "Outstanding", kind: "money" },
      { key: "status", label: "Lease" },
    ],
    rows,
  }
}

function workforce(s: Sources, c: BuildContext): ReportResult {
  const f = c.filters
  const workers = s.workers.filter((w) => siteOk(w.currentSite, f) && projectOk(w.currentProject, f))
  const rows = workers.map((w) => {
    const present = sum(w.attendance.map((a) => a.present))
    const total = sum(w.attendance.map((a) => a.total))
    const pay = s.payroll.filter((p) => p.workerId === w.id && (!(f.from || f.to) || inRange(`${keyFromLabel(p.month)}-15`, f)))
    return {
      worker: w.name,
      role: w.role,
      site: w.currentSite || "-",
      attendance: pct(present, total),
      days: sum(pay.map((p) => p.workDays)),
      payroll: c.fx(sum(pay.map((p) => p.totalPay))),
      pending: c.fx(sum(pay.filter((p) => p.status !== PaymentStatus.Paid).map((p) => p.totalPay))),
    }
  })
  const months = new Map<string, { present: number; total: number }>()
  workers.forEach((w) =>
    w.attendance.forEach((a) => {
      const m = months.get(a.month) ?? { present: 0, total: 0 }
      months.set(a.month, { present: m.present + a.present, total: m.total + a.total })
    }),
  )
  return {
    kpis: [
      { label: "Workers", value: rows.length, kind: "number" },
      { label: "Average attendance", value: rows.length ? Math.round((sum(rows.map((r) => r.attendance)) / rows.length) * 10) / 10 : 0, kind: "percent" },
      { label: "Payroll total", value: sum(rows.map((r) => r.payroll)), kind: "money" },
      { label: "Payroll pending", value: sum(rows.map((r) => r.pending)), kind: "money" },
    ],
    chart: {
      kind: "line",
      xKey: "month",
      data: Array.from(months.entries()).map(([month, v]) => ({ month, rate: pct(v.present, v.total) })),
      series: [{ key: "rate", label: "Attendance %", percent: true }],
    },
    columns: [
      { key: "worker", label: "Worker" },
      { key: "role", label: "Role" },
      { key: "site", label: "Site" },
      { key: "attendance", label: "Attendance", kind: "percent" },
      { key: "days", label: "Days paid", kind: "number" },
      { key: "payroll", label: "Payroll", kind: "money" },
      { key: "pending", label: "Pending pay", kind: "money" },
    ],
    rows,
  }
}

function inventory(s: Sources, c: BuildContext): ReportResult {
  const list = s.materials.filter((m) => siteOk(m.siteName, c.filters))
  const rows = list.map((m) => ({
    material: m.name,
    category: m.category,
    site: m.siteName,
    stock: m.stock,
    min: m.minStock,
    price: c.fx(m.unitPrice),
    value: c.fx(m.stock * m.unitPrice),
    status: m.stock < m.minStock ? "Low stock" : "OK",
  }))
  const byCat = new Map<string, number>()
  rows.forEach((r) => byCat.set(r.category, (byCat.get(r.category) ?? 0) + r.value))
  return {
    kpis: [
      { label: "Items", value: rows.length, kind: "number" },
      { label: "Stock value", value: sum(rows.map((r) => r.value)), kind: "money" },
      { label: "Low stock items", value: rows.filter((r) => r.status === "Low stock").length, kind: "number" },
      { label: "Categories", value: byCat.size, kind: "number" },
    ],
    chart: {
      kind: "bar",
      xKey: "category",
      data: Array.from(byCat.entries()).map(([category, value]) => ({ category, value: round(value) })),
      series: [{ key: "value", label: "Stock value", money: true }],
    },
    columns: [
      { key: "material", label: "Material" },
      { key: "category", label: "Category" },
      { key: "site", label: "Site" },
      { key: "stock", label: "Stock", kind: "number" },
      { key: "min", label: "Minimum", kind: "number" },
      { key: "price", label: "Unit price", kind: "money" },
      { key: "value", label: "Value", kind: "money" },
      { key: "status", label: "Status" },
    ],
    rows,
  }
}

function vendorPerformance(s: Sources, c: BuildContext): ReportResult {
  const f = c.filters
  const rows = s.vendors
    .map((v) => {
      const contracts = s.contracts.filter((k) => sameName(k.vendorName, v.name) && siteOk(k.siteName, f))
      const payments = s.vendorPayments.filter((p) => sameName(p.vendorName, v.name))
      const paid = payments.filter((p) => p.status === PaymentStatus.Paid && p.paidDate)
      const onTime = paid.filter((p) => day(p.paidDate) <= day(p.dueDate)).length
      return {
        vendor: v.name,
        trade: v.tradeType,
        rating: v.rating,
        contracts: contracts.length,
        value: c.fx(sum(contracts.map((k) => k.value))),
        paid: c.fx(sum(paid.map((p) => p.amount))),
        open: c.fx(sum(payments.filter((p) => p.status !== PaymentStatus.Paid && p.status !== PaymentStatus.Cancelled).map((p) => p.amount))),
        ontime: paid.length ? pct(onTime, paid.length) : 0,
        completion: pct(v.projectsCompleted, v.totalContracts),
      }
    })
    .filter((r) => !f.site || r.contracts > 0)
  const total = sum(rows.map((r) => r.value))
  return {
    kpis: [
      { label: "Vendors", value: rows.length, kind: "number" },
      { label: "Average rating", value: rows.length ? Math.round((sum(rows.map((r) => r.rating)) / rows.length) * 10) / 10 : 0, kind: "number" },
      { label: "Contract value", value: total, kind: "money" },
      { label: "Open payables", value: sum(rows.map((r) => r.open)), kind: "money" },
    ],
    chart: {
      kind: "bar",
      xKey: "vendor",
      data: [...rows]
        .sort((a, b) => b.value - a.value)
        .slice(0, 8)
        .map((r) => ({ vendor: short(r.vendor, 14), value: r.value })),
      series: [{ key: "value", label: "Contract value", money: true }],
    },
    columns: [
      { key: "vendor", label: "Vendor" },
      { key: "trade", label: "Trade" },
      { key: "rating", label: "Rating", kind: "number" },
      { key: "contracts", label: "Contracts", kind: "number" },
      { key: "value", label: "Contract value", kind: "money" },
      { key: "paid", label: "Paid", kind: "money" },
      { key: "open", label: "Open", kind: "money" },
      { key: "ontime", label: "On-time payments", kind: "percent" },
      { key: "completion", label: "Completion", kind: "percent" },
    ],
    rows,
  }
}

export const BUILDERS: Record<string, (s: Sources, c: BuildContext) => ReportResult> = {
  "project-status": projectStatus,
  "budget-vs-actual": budgetVsActual,
  "cash-flow": cashFlow,
  ageing,
  "sales-performance": salesPerformance,
  occupancy,
  workforce,
  inventory,
  "vendor-performance": vendorPerformance,
}
