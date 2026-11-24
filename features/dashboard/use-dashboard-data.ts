"use client"

import { useMemo } from "react"
import {
  addDays,
  addMonths,
  addWeeks,
  differenceInCalendarDays,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
} from "date-fns"
import {
  useBilling,
  useExpenses,
  useLeases,
  useMaterials,
  useProjects,
  useProjectTasks,
  usePurchaseOrders,
  useRentPayments,
  useSites,
  useTasks,
  useVendorContracts,
  useVendorPayments,
  useWorkers,
} from "@/lib/store"
import { useDemoToday } from "@/features/shared/demo-clock"
import { PaymentStatus, ProjectStatus, SiteStatus, TaskStatus } from "@/types"
import { ProjectTaskStatus } from "@/types/projects"
import { formatCurrency } from "@/features/shared/format"

export type RangeKey = "30d" | "90d" | "ytd" | "all"

export const RANGE_LABELS: Record<RangeKey, string> = {
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  ytd: "Year to date",
  all: "All time",
}

export type AttentionKind = "tasks" | "stock" | "payments" | "expiring"
export interface AttentionItem {
  id: string
  title: string
  detail: string
  href: string
  tone: "danger" | "warning"
}

export type ActivityKind = "site" | "project" | "worker" | "payment" | "task" | "material"
export interface ActivityEntry {
  id: string
  kind: ActivityKind
  message: string
  user: string
  at: Date
  href: string
}

export interface UpcomingEntry {
  id: string
  source: "task" | "project-task"
  title: string
  context: string
  due: Date
  priority: string
}

const toDate = (iso?: string) => {
  if (!iso) return null
  const d = parseISO(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

const inRange = (iso: string | undefined, from: Date | null, to: Date) => {
  const d = toDate(iso)
  if (!d) return false
  return (!from || d >= from) && d <= addDays(to, 1)
}

function relDays(target: Date, asOf: Date) {
  const n = differenceInCalendarDays(target, asOf)
  if (n === 0) return "today"
  return n > 0 ? `in ${n} day${n === 1 ? "" : "s"}` : `${-n} day${n === -1 ? "" : "s"} ago`
}

export function useDashboardData(range: RangeKey) {
  const asOf = useDemoToday()
  const sites = useSites((s) => s.items)
  const projects = useProjects((s) => s.items)
  const workers = useWorkers((s) => s.items)
  const tasks = useTasks((s) => s.items)
  const projectTasks = useProjectTasks((s) => s.items)
  const expenses = useExpenses((s) => s.items)
  const billing = useBilling((s) => s.items)
  const materials = useMaterials((s) => s.items)
  const orders = usePurchaseOrders((s) => s.items)
  const rent = useRentPayments((s) => s.items)
  const vendorPayments = useVendorPayments((s) => s.items)
  const contracts = useVendorContracts((s) => s.items)
  const leases = useLeases((s) => s.items)

  return useMemo(() => {
    // ---- range -------------------------------------------------------------
    let from: Date | null = null
    if (range === "30d") from = subDays(asOf, 29)
    else if (range === "90d") from = subDays(asOf, 89)
    else if (range === "ytd") from = startOfYear(asOf)
    const prevFrom = from && range !== "ytd" ? subDays(from, differenceInCalendarDays(asOf, from) + 1) : null
    const prevTo = from ? subDays(from, 1) : null

    const liveBilling = billing.filter((b) => b.status !== PaymentStatus.Cancelled)
    const billedIn = (f: Date | null, t: Date) => liveBilling.filter((b) => inRange(b.issuedDate, f, t))
    const expensesIn = (f: Date | null, t: Date) => expenses.filter((e) => inRange(e.date, f, t))
    const sum = (xs: { amount: number }[]) => xs.reduce((a, x) => a + x.amount, 0)

    const billed = sum(billedIn(from, asOf))
    const collected = sum(billedIn(from, asOf).filter((b) => b.status === PaymentStatus.Paid))
    const spent = sum(expensesIn(from, asOf))
    const prevBilled = prevFrom && prevTo ? sum(billedIn(prevFrom, prevTo)) : null
    const prevSpent = prevFrom && prevTo ? sum(expensesIn(prevFrom, prevTo)) : null
    const delta = (cur: number, prev: number | null) =>
      prev == null || prev === 0 ? undefined : Math.round(((cur - prev) / prev) * 100)

    // ---- headline counts ---------------------------------------------------
    const openProjectTasks = projectTasks.filter(
      (t) => t.status !== ProjectTaskStatus.Completed && t.status !== ProjectTaskStatus.Cancelled,
    )
    const openTasks = tasks.filter((t) => t.status !== TaskStatus.Done)

    // ---- chart series ------------------------------------------------------
    const dates = [...liveBilling.map((b) => b.issuedDate), ...expenses.map((e) => e.date)]
      .map(toDate)
      .filter((d): d is Date => !!d)
    const seriesFrom = from ?? (dates.length ? new Date(Math.min(...dates.map((d) => d.getTime()))) : subDays(asOf, 89))
    const weekly = differenceInCalendarDays(asOf, seriesFrom) <= 120
    const bucketStart = (d: Date) => (weekly ? startOfWeek(d, { weekStartsOn: 1 }) : startOfMonth(d))
    const buckets: { key: string; label: string; revenue: number; expenses: number }[] = []
    for (let d = bucketStart(seriesFrom); d <= asOf; d = weekly ? addWeeks(d, 1) : addMonths(d, 1)) {
      buckets.push({ key: format(d, "yyyy-MM-dd"), label: format(d, weekly ? "d MMM" : "MMM yy"), revenue: 0, expenses: 0 })
    }
    const bucketOf = (iso: string) => {
      const d = toDate(iso)
      return d ? buckets.find((b) => b.key === format(bucketStart(d), "yyyy-MM-dd")) : undefined
    }
    billedIn(from, asOf).forEach((b) => {
      const bucket = bucketOf(b.issuedDate)
      if (bucket) bucket.revenue += b.amount
    })
    expensesIn(from, asOf).forEach((e) => {
      const bucket = bucketOf(e.date)
      if (bucket) bucket.expenses += e.amount
    })

    const byCategory = new Map<string, number>()
    expensesIn(from, asOf).forEach((e) => byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount))
    const expenseByCategory = [...byCategory.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    const siteBudget = sites
      .filter((s) => s.budget > 0)
      .map((s) => ({ name: s.name, budget: s.budget, spent: s.spent, pct: Math.round((s.spent / s.budget) * 100) }))
      .sort((a, b) => b.budget - a.budget)
      .slice(0, 6)

    const projectProgress = projects
      .filter((p) => p.status === ProjectStatus.InProgress)
      .map((p) => ({ id: p.id, name: p.name, progress: p.progress }))
      .sort((a, b) => b.progress - a.progress)
      .slice(0, 6)

    // ---- needs attention ---------------------------------------------------
    const money = (n: number) => formatCurrency(n, { compact: true })
    const overdueTasks: AttentionItem[] = [
      ...openTasks
        .filter((t) => toDate(t.dueDate) && toDate(t.dueDate)! < asOf)
        .map((t) => ({
          id: t.id,
          title: t.title,
          detail: `${t.assignedTo} - due ${relDays(toDate(t.dueDate)!, asOf)}`,
          href: "/tasks",
          tone: "danger" as const,
          sort: toDate(t.dueDate)!.getTime(),
        })),
      ...openProjectTasks
        .filter((t) => toDate(t.dueDate) && toDate(t.dueDate)! < asOf)
        .map((t) => ({
          id: t.id,
          title: t.title,
          detail: `${t.assignedTo} - due ${relDays(toDate(t.dueDate)!, asOf)}`,
          href: `/projects/${t.projectId}/tasks`,
          tone: "danger" as const,
          sort: toDate(t.dueDate)!.getTime(),
        })),
    ]
      .sort((a, b) => a.sort - b.sort)
      .map((x) => ({ id: x.id, title: x.title, detail: x.detail, href: x.href, tone: x.tone }))

    const lowStock: AttentionItem[] = materials
      .filter((m) => m.stock <= m.minStock)
      .map((m) => ({
        id: m.id,
        title: m.name,
        detail: `${m.stock} ${m.unit} left (min ${m.minStock}) - ${m.siteName}`,
        href: "/materials/inventory",
        tone: m.stock === 0 ? ("danger" as const) : ("warning" as const),
      }))

    const isLate = (status: PaymentStatus, due: string) =>
      status === PaymentStatus.Overdue ||
      ((status === PaymentStatus.Pending || status === PaymentStatus.Partial) && !!toDate(due) && toDate(due)! < asOf)
    const overduePayments: AttentionItem[] = [
      ...billing
        .filter((b) => isLate(b.status, b.dueDate))
        .map((b) => ({ id: b.id, title: `${b.id} - ${b.clientName}`, detail: `${money(b.amount)} receivable, due ${format(toDate(b.dueDate) ?? asOf, "d MMM yyyy")}`, href: "/budget/billing", tone: "danger" as const })),
      ...rent
        .filter((r) => isLate(r.status, r.dueDate))
        .map((r) => ({ id: r.id, title: `Rent - ${r.tenantName}`, detail: `${money(r.amount)} for ${r.month}`, href: "/rentals", tone: "danger" as const })),
      ...vendorPayments
        .filter((v) => isLate(v.status, v.dueDate))
        .map((v) => ({ id: v.id, title: `${v.invoiceNo} - ${v.vendorName}`, detail: `${money(v.amount)} payable, due ${format(toDate(v.dueDate) ?? asOf, "d MMM yyyy")}`, href: "/vendors", tone: "warning" as const })),
    ]

    const horizon = addDays(asOf, 90)
    const expiring: AttentionItem[] = [
      ...contracts
        .filter((c) => c.status === "active" && toDate(c.endDate) && toDate(c.endDate)! <= horizon)
        .map((c) => ({ id: c.id, title: `Contract - ${c.vendorName}`, detail: `Ends ${relDays(toDate(c.endDate)!, asOf)}`, href: "/vendors/contracts", tone: toDate(c.endDate)! < asOf ? ("danger" as const) : ("warning" as const) })),
      ...leases
        .filter((l) => l.status === "active" && toDate(l.endDate) && toDate(l.endDate)! <= horizon)
        .map((l) => ({ id: l.id, title: `Lease - ${l.tenantName}`, detail: `${l.unitName} ends ${relDays(toDate(l.endDate)!, asOf)}`, href: "/rentals", tone: toDate(l.endDate)! < asOf ? ("danger" as const) : ("warning" as const) })),
      ...workers.flatMap((w) =>
        w.certifications
          .filter((c) => toDate(c.expiryDate) && toDate(c.expiryDate)! <= horizon)
          .map((c) => ({ id: `${w.id}-${c.name}`, title: `${c.name} - ${w.name}`, detail: `Certification expires ${relDays(toDate(c.expiryDate)!, asOf)}`, href: `/workers/${w.id}`, tone: toDate(c.expiryDate)! < asOf ? ("danger" as const) : ("warning" as const) })),
      ),
    ]

    // ---- activity ----------------------------------------------------------
    const activity: ActivityEntry[] = []
    const push = (e: Omit<ActivityEntry, "at"> & { at: Date | null }) => e.at && activity.push({ ...e, at: e.at })
    projects.forEach((p) =>
      (p.activityLogs ?? []).forEach((l) =>
        push({ id: `${p.id}-${l.id}`, kind: "project", message: `${l.title} (${p.name})`, user: l.user, at: toDate(l.date), href: `/projects/${p.id}` }),
      ),
    )
    expenses.forEach((e) =>
      push({ id: e.id, kind: "payment", message: `Expense recorded: ${e.description} (${money(e.amount)})`, user: e.vendorName ?? e.category, at: toDate(e.date), href: "/budget/expenses" }),
    )
    billing.forEach((b) =>
      push({ id: b.id, kind: "payment", message: `Invoice ${b.id} issued to ${b.clientName} (${money(b.amount)})`, user: "Accounts", at: toDate(b.issuedDate), href: "/budget/billing" }),
    )
    tasks.forEach((t) => {
      push({ id: `${t.id}-c`, kind: "task", message: `Task created: ${t.title}`, user: t.assignedBy, at: toDate(t.createdDate), href: "/tasks" })
      if (t.completedDate) push({ id: `${t.id}-d`, kind: "task", message: `Task completed: ${t.title}`, user: t.assignedTo, at: toDate(t.completedDate), href: "/tasks" })
    })
    orders.forEach((o) =>
      push({ id: o.id, kind: "material", message: `Purchase order: ${o.quantity} x ${o.materialName} from ${o.vendorName}`, user: o.siteName, at: toDate(o.orderDate), href: "/materials/orders" }),
    )
    workers.forEach((w) =>
      push({ id: `${w.id}-j`, kind: "worker", message: `${w.name} joined as ${w.role}`, user: "HR", at: toDate(w.joinDate), href: `/workers/${w.id}` }),
    )
    activity.sort((a, b) => b.at.getTime() - a.at.getTime())

    // ---- upcoming tasks ----------------------------------------------------
    const upcomingRaw: (Omit<UpcomingEntry, "due"> & { due: Date | null })[] = [
      ...openTasks.map((t) => ({ id: t.id, source: "task" as const, title: t.title, context: t.projectName, due: toDate(t.dueDate), priority: t.priority })),
      ...openProjectTasks.map((t) => ({ id: t.id, source: "project-task" as const, title: t.title, context: projects.find((p) => p.id === t.projectId)?.name ?? "", due: toDate(t.dueDate), priority: t.priority })),
    ]
    const upcoming = upcomingRaw
      .filter((t): t is UpcomingEntry => !!t.due)
      .sort((a, b) => a.due.getTime() - b.due.getTime())

    return {
      asOf,
      sites: { total: sites.length, active: sites.filter((s) => s.status === SiteStatus.UnderConstruction).length },
      projects: { total: projects.length, inProgress: projects.filter((p) => p.status === ProjectStatus.InProgress).length },
      workers: { total: workers.length, assigned: workers.filter((w) => w.status === "assigned").length },
      openTaskCount: openTasks.length + openProjectTasks.length,
      billed,
      collected,
      spent,
      net: billed - spent,
      billedDelta: delta(billed, prevBilled),
      spentDelta: delta(spent, prevSpent),
      series: buckets,
      weekly,
      expenseByCategory,
      siteBudget,
      projectProgress,
      attention: { tasks: overdueTasks, stock: lowStock, payments: overduePayments, expiring } as Record<AttentionKind, AttentionItem[]>,
      activity: activity.slice(0, 8),
      upcoming: upcoming.slice(0, 6),
    }
  }, [range, asOf, sites, projects, workers, tasks, projectTasks, expenses, billing, materials, orders, rent, vendorPayments, contracts, leases])
}
