"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine, RiFundsLine, RiMoneyDollarCircleLine, RiPieChartLine, RiWalletLine } from "@remixicon/react"
import { Area, CartesianGrid, ComposedChart, Legend, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, Bar } from "recharts"
import { Button } from "@/components/base/buttons/button"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useBudgetAllocations, useSites, useVendorPayments } from "@/lib/store"
import { useBillingX, useBudgetLines, useContractLifecycles, useExpensesX, useInvoicePayments } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import { PaymentStatus } from "@/types"
import type { BudgetLine } from "@/types/ops-ext"
import { fmtCompact, fmtMoney, fmtPct, monthKey, monthLabel, todayISO } from "@/features/ops-kit/format"
import { FInput, FNumber, FSelect, FormDialog, PlainSelect, useFormDialog } from "@/features/ops-kit/fields"
import { opt, useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { Card, CardRow, ChartTooltip, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ProgressBarLite, ResponsiveTable, RowMenu, Tag, Toolbar, useReady } from "@/features/ops-kit/ui"
import { allocationRows, balanceOf, elapsed, isCounted, monthRange, sCurve } from "./derive"
import { EXPENSE_CATEGORIES } from "./expenses"
import { addMonths, format, parseISO } from "date-fns"

const CATS = [...EXPENSE_CATEGORIES, "Contingency"]
const axis = { fontSize: 12, fill: "var(--color-text-tertiary)" }

const allocSchema = z.object({ siteName: z.string().min(1, "Choose a site"), budget: z.number().positive("Budget must be above 0") })
const lineSchema = z.object({
  siteName: z.string().min(1, "Choose a site"),
  costCode: z.string().min(2, "Cost code is required"),
  category: z.string().min(1, "Choose a category"),
  description: z.string().min(2, "Describe the line"),
  budget: z.number().min(0),
})
type LineForm = z.infer<typeof lineSchema>

export function BudgetOverview() {
  const ready = useReady()
  const can = useCan()
  const sites = useSiteOptions()
  const siteRecords = useSites((s) => s.items)
  const allocs = useBudgetAllocations()
  const lines = useBudgetLines()
  const expenses = useExpensesX((s) => s.items)
  const billing = useBillingX((s) => s.items)
  const payments = useInvoicePayments((s) => s.items)
  const vendorPays = useVendorPayments((s) => s.items)
  const lifecycles = useContractLifecycles((s) => s.items)
  const [tab, setTab] = useState("overview")
  const [curveSite, setCurveSite] = useState("")
  const [deleting, setDeleting] = useState<BudgetLine | null>(null)
  const allocDlg = useFormDialog(allocSchema, { siteName: "", budget: 0 })
  const lineDlg = useFormDialog(lineSchema, { siteName: "", costCode: "", category: "", description: "", budget: 0 })

  const rows = useMemo(() => allocationRows(allocs.items, expenses), [allocs.items, expenses])
  const totals = useMemo(() => {
    const budget = rows.reduce((s, r) => s + r.budget, 0)
    const actual = rows.reduce((s, r) => s + r.actual, 0)
    return { budget, actual, remaining: budget - actual, pct: budget ? (actual / budget) * 100 : 0, over: rows.filter((r) => r.utilizationNow > 90).length }
  }, [rows])

  const lineList = useList<BudgetLine>({
    items: lines.items,
    search: (l, q) => [l.costCode, l.description, l.siteName, l.category].some((x) => x.toLowerCase().includes(q)),
    filters: { site: (l, v) => l.siteName === v, category: (l, v) => l.category === v },
    sorters: { code: (a, b) => a.siteName.localeCompare(b.siteName) || a.costCode.localeCompare(b.costCode), budget: (a, b) => b.budget - a.budget },
    defaultSort: "code",
    pageSize: 10,
  })
  const actualFor = (l: BudgetLine) => expenses.filter((e) => e.siteName === l.siteName && e.category === l.category && isCounted(e)).reduce((s, e) => s + e.amount, 0)

  function saveAlloc(v: z.infer<typeof allocSchema>) {
    const existing = allocs.items.find((a) => a.siteName === v.siteName)
    if (existing) { allocs.update(existing.id, { budget: v.budget, remaining: v.budget - existing.spent, utilization: Math.round((existing.spent / v.budget) * 100) }); notifySaved("Budget") }
    else { allocs.add({ siteName: v.siteName, budget: v.budget, spent: 0, remaining: v.budget, utilization: 0 }); notifyCreated("Budget") }
  }
  function saveLine(v: LineForm) {
    if (lineDlg.editId) { lines.update(lineDlg.editId, v); notifySaved("Cost code") } else { lines.add(v); notifyCreated("Cost code") }
  }

  /* ---- S-curve ---- */
  const curveName = curveSite || rows[0]?.siteName || ""
  const curve = useMemo(() => {
    const site = siteRecords.find((s) => s.name === curveName)
    const alloc = rows.find((r) => r.siteName === curveName)
    if (!site || !alloc) return { data: [], todayLabel: "", eac: 0 }
    const months = monthRange(site.startDate, site.estimatedEndDate)
    const n = Math.max(months.length - 1, 1)
    const tNow = elapsed(site.startDate, site.estimatedEndDate)
    const norm = sCurve(tNow) || 0.01
    const progress = Math.max(site.progress / 100, 0.05)
    const eac = Math.max(alloc.actual / progress, alloc.actual)
    const nowKey = todayISO().slice(0, 7)
    const data = months.map((m, i) => {
      const t = i / n
      const planned = Math.round(alloc.budget * sCurve(t))
      const past = m <= nowKey
      return {
        month: monthLabel(m),
        Planned: planned,
        Actual: past ? Math.round(alloc.actual * Math.min(1, sCurve(t) / norm)) : undefined,
        Forecast: !past || m === nowKey ? Math.round(alloc.actual + (eac - alloc.actual) * Math.max(0, (sCurve(t) - sCurve(tNow)) / Math.max(1 - sCurve(tNow), 0.01))) : undefined,
      }
    })
    return { data, todayLabel: monthLabel(nowKey), eac }
  }, [curveName, siteRecords, rows])

  /* ---- cash flow ---- */
  const cash = useMemo(() => {
    const nowKey = todayISO().slice(0, 7)
    const inflow = new Map<string, number>()
    const outflow = new Map<string, number>()
    const bump = (m: Map<string, number>, k: string, v: number) => m.set(k, (m.get(k) ?? 0) + v)
    const clamp = (d: string) => (d.slice(0, 7) < nowKey ? nowKey : d.slice(0, 7))
    payments.forEach((p) => bump(inflow, monthKey(p.date), p.amount))
    billing.filter((b) => b.status !== "Cancelled").forEach((b) => { const bal = balanceOf(b, payments); if (bal > 0) bump(inflow, clamp(b.dueDate), bal) })
    expenses.filter(isCounted).forEach((e) => bump(outflow, monthKey(e.date), e.amount))
    vendorPays.forEach((p) => { if (p.status === PaymentStatus.Paid) bump(outflow, monthKey(p.paidDate ?? p.dueDate), p.amount); else if (p.status !== PaymentStatus.Cancelled) bump(outflow, clamp(p.dueDate), p.amount) })
    lifecycles.forEach((c) => c.stage !== "closed" && c.schedule.forEach((m) => { if (!m.paid) bump(outflow, clamp(m.dueDate), m.amount) }))
    const keys = [...inflow.keys(), ...outflow.keys()].filter((k) => k)
    const first = keys.length ? [...keys].sort()[0] : nowKey
    const start = first < format(addMonths(parseISO(`${nowKey}-01`), -5), "yyyy-MM") ? format(addMonths(parseISO(`${nowKey}-01`), -5), "yyyy-MM") : first
    const end = format(addMonths(parseISO(`${nowKey}-01`), 6), "yyyy-MM")
    let running = 0
    return monthRange(`${start}-01`, `${end}-01`).map((m) => {
      const i = inflow.get(m) ?? 0
      const o = outflow.get(m) ?? 0
      running += i - o
      return { month: monthLabel(m), Inflow: i, Outflow: -o, "Net position": running, forecast: m > nowKey }
    })
  }, [payments, billing, expenses, vendorPays, lifecycles])

  return (
    <Page title="Budget" description="Allocations, cost codes, S-curve and cash-flow forecast, all derived from the ledgers." actions={can("budget", "edit") ? <Button leadingIcon={RiAddLine} onClick={() => allocDlg.openNew()}>Set site budget</Button> : null}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Total budget" value={fmtMoney(totals.budget)} icon={RiWalletLine} />
          <Kpi label="Spent to date" value={fmtMoney(totals.actual)} icon={RiMoneyDollarCircleLine} hint={`${fmtPct(totals.pct)} of budget`} />
          <Kpi label="Remaining" value={fmtMoney(totals.remaining)} icon={RiPieChartLine} tone={totals.remaining < 0 ? "danger" : "default"} />
          <Kpi label="Sites above 90%" value={totals.over} icon={RiFundsLine} tone={totals.over ? "danger" : "default"} />
        </KpiGrid>
      )}
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <TabList aria-label="Budget views">
          <Tab id="overview">Allocations</Tab>
          <Tab id="codes" count={lines.items.length}>Cost codes</Tab>
          <Tab id="forecast">S-curve and cash flow</Tab>
        </TabList>

        <TabPanel id="overview" className="flex flex-col gap-4">
          {!ready ? <ListSkeleton /> : rows.length === 0 ? <Empty title="No budgets set" action={can("budget", "edit") ? { label: "Set site budget", onClick: () => allocDlg.openNew() } : undefined} /> : (
            <ResponsiveTable
              label="Budget allocations"
              rows={rows}
              rowKey={(r) => r.id}
              columns={[
                { key: "s", header: "Site", cell: (r) => <span className="text-body-medium">{r.siteName}</span> },
                { key: "b", header: "Budget", cell: (r) => fmtMoney(r.budget) },
                { key: "a", header: "Spent", cell: (r) => fmtMoney(r.actual) },
                { key: "r", header: "Remaining", cell: (r) => <span className={r.remainingNow < 0 ? "text-text-error-primary" : ""}>{fmtMoney(r.remainingNow)}</span> },
                { key: "u", header: "Utilisation", cell: (r) => <div className="w-36"><ProgressBarLite value={r.utilizationNow} tone={r.utilizationNow > 100 ? "bad" : r.utilizationNow > 85 ? "warn" : "ok"} /><span className="text-caption-1-medium text-text-tertiary">{fmtPct(r.utilizationNow)}</span></div> },
                { key: "x", header: "", cell: (r) => can("budget", "edit") ? <RowMenu actions={[{ label: "Edit budget", onClick: () => allocDlg.openEdit({ siteName: r.siteName, budget: r.budget }, r.id) }, { label: "Delete", danger: true, onClick: () => removeWithUndo(useBudgetAllocations, r.id, "Budget") }]} /> : null },
              ]}
              card={(r) => (
                <div>
                  <div className="mb-2 flex items-center justify-between"><span className="text-body-medium text-text-primary">{r.siteName}</span>{can("budget", "edit") ? <RowMenu actions={[{ label: "Edit budget", onClick: () => allocDlg.openEdit({ siteName: r.siteName, budget: r.budget }, r.id) }]} /> : null}</div>
                  <ProgressBarLite value={r.utilizationNow} tone={r.utilizationNow > 100 ? "bad" : r.utilizationNow > 85 ? "warn" : "ok"} />
                  <CardRow label="Budget">{fmtMoney(r.budget)}</CardRow>
                  <CardRow label="Spent">{fmtMoney(r.actual)}</CardRow>
                  <CardRow label="Remaining">{fmtMoney(r.remainingNow)}</CardRow>
                </div>
              )}
            />
          )}
        </TabPanel>

        <TabPanel id="codes" className="flex flex-col gap-4">
          <Toolbar q={lineList.q} onQ={lineList.setQ} placeholder="Search cost codes" trailing={can("budget", "create") ? <Button leadingIcon={RiAddLine} onClick={() => lineDlg.openNew()}>Add cost code</Button> : null}>
            <FilterSelect label="Site" value={lineList.filterValues.site ?? "all"} onChange={(v) => lineList.setFilter("site", v)} options={sites} />
            <FilterSelect label="Category" value={lineList.filterValues.category ?? "all"} onChange={(v) => lineList.setFilter("category", v)} options={opt(CATS)} />
          </Toolbar>
          {!ready ? <ListSkeleton /> : lineList.total === 0 ? <Empty title="No cost codes match" action={can("budget", "create") ? { label: "Add cost code", onClick: () => lineDlg.openNew() } : undefined} /> : (
            <>
              <ResponsiveTable
                label="Cost codes"
                rows={lineList.rows}
                rowKey={(l) => l.id}
                columns={[
                  { key: "c", header: "Code", cell: (l) => <span className="text-body-medium">{l.costCode}</span> },
                  { key: "d", header: "Description", cell: (l) => <div><div className="text-body-regular text-text-primary">{l.description}</div><div className="text-caption-1-medium text-text-tertiary">{l.siteName}</div></div> },
                  { key: "cat", header: "Category", cell: (l) => <Tag>{l.category}</Tag> },
                  { key: "b", header: "Budget", cell: (l) => fmtMoney(l.budget) },
                  { key: "a", header: "Actual", cell: (l) => fmtMoney(actualFor(l)) },
                  { key: "v", header: "Variance", cell: (l) => { const v = l.budget - actualFor(l); return <span className={v < 0 ? "text-text-error-primary" : ""}>{fmtMoney(v)}</span> } },
                  { key: "x", header: "", cell: (l) => <LineMenu l={l} /> },
                ]}
                card={(l) => (
                  <div>
                    <div className="mb-1 flex items-start justify-between gap-2"><div><div className="text-body-medium text-text-primary">{l.costCode} · {l.description}</div><div className="text-caption-1-medium text-text-tertiary">{l.siteName}</div></div><LineMenu l={l} /></div>
                    <CardRow label="Budget">{fmtMoney(l.budget)}</CardRow>
                    <CardRow label="Actual">{fmtMoney(actualFor(l))}</CardRow>
                    <CardRow label="Variance">{fmtMoney(l.budget - actualFor(l))}</CardRow>
                  </div>
                )}
              />
              <Pager page={lineList.page} totalPages={lineList.totalPages} total={lineList.total} onChange={lineList.setPage} />
            </>
          )}
        </TabPanel>

        <TabPanel id="forecast" className="flex flex-col gap-4">
          <Card title="Project S-curve (cumulative cost)" actions={<PlainSelect label="Site" className="w-56" value={curveName} onChange={setCurveSite} options={sites} />}>
            {curve.data.length === 0 ? <Empty title="Select a site with a budget" /> : (
              <>
                <p className="mb-3 text-body-regular text-text-secondary">Estimate at completion {fmtMoney(curve.eac)} against budget {fmtMoney(rows.find((r) => r.siteName === curveName)?.budget ?? 0)}.</p>
                <div className="h-72 w-full" role="img" aria-label="S-curve chart of planned, actual and forecast cumulative cost">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={curve.data} margin={{ left: 0, right: 8, top: 8 }}>
                      <defs><linearGradient id="plannedFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.3} /><stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} /></linearGradient></defs>
                      <CartesianGrid stroke="var(--color-chart-track)" vertical={false} />
                      <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={24} />
                      <YAxis tickFormatter={(v) => fmtCompact(v)} tick={axis} axisLine={false} tickLine={false} width={60} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Area dataKey="Planned" stroke="var(--color-chart-1)" fill="url(#plannedFill)" strokeWidth={2} dot={false} />
                      <Line dataKey="Actual" stroke="var(--color-chart-2-active)" strokeWidth={2.5} dot={false} connectNulls />
                      <Line dataKey="Forecast" stroke="var(--color-chart-3)" strokeWidth={2} strokeDasharray="5 4" dot={false} connectNulls />
                      {curve.todayLabel ? <ReferenceLine x={curve.todayLabel} stroke="var(--color-chart-cursor)" strokeDasharray="4 4" /> : null}
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </Card>
          <Card title="Cash-flow forecast" actions={<span className="text-caption-1-medium text-text-tertiary">Receipts and outstanding invoices vs costs, unpaid vendor bills and contract milestones</span>}>
            <div className="h-72 w-full" role="img" aria-label="Monthly cash inflow, outflow and net position">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={cash} margin={{ left: 0, right: 8, top: 8 }} stackOffset="sign">
                  <CartesianGrid stroke="var(--color-chart-track)" vertical={false} />
                  <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => fmtCompact(v)} tick={axis} axisLine={false} tickLine={false} width={60} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Inflow" stackId="a" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Outflow" stackId="a" fill="var(--color-chart-3)" radius={[0, 0, 4, 4]} />
                  <Line dataKey="Net position" stroke="var(--color-chart-5)" strokeWidth={2.5} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      <FormDialog isOpen={allocDlg.isOpen} onOpenChange={allocDlg.setOpen} title="Site budget" description="Setting a budget for a site that already has one updates it." size="sm" form={allocDlg.form} onValid={saveAlloc}>
        <FSelect form={allocDlg.form} name="siteName" label="Site" options={sites} wide />
        <FNumber form={allocDlg.form} name="budget" label="Total budget" money wide />
      </FormDialog>
      <FormDialog isOpen={lineDlg.isOpen} onOpenChange={lineDlg.setOpen} title={lineDlg.editId ? "Edit cost code" : "Add cost code"} form={lineDlg.form} onValid={saveLine}>
        <FSelect form={lineDlg.form} name="siteName" label="Site" options={sites} />
        <FSelect form={lineDlg.form} name="category" label="Category" options={opt(CATS)} />
        <FInput form={lineDlg.form} name="costCode" label="Cost code" placeholder="M-210" />
        <FNumber form={lineDlg.form} name="budget" label="Budget" money />
        <FInput form={lineDlg.form} name="description" label="Description" wide />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting ? `cost code ${deleting.costCode}` : "cost code"} onConfirm={() => deleting && removeWithUndo(useBudgetLines, deleting.id, "Cost code")} />
    </Page>
  )

  function LineMenu({ l }: { l: BudgetLine }) {
    return (
      <RowMenu actions={[
        { label: "Edit", onClick: () => lineDlg.openEdit({ siteName: l.siteName, costCode: l.costCode, category: l.category, description: l.description, budget: l.budget }, l.id), hidden: !can("budget", "edit") },
        { label: "Delete", danger: true, onClick: () => setDeleting(l), hidden: !can("budget", "delete") },
      ]} />
    )
  }
}
