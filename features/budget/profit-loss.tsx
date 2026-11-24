"use client"

import { useMemo } from "react"
import { RiArrowDownLine, RiArrowUpLine, RiMoneyDollarCircleLine, RiPercentLine } from "@remixicon/react"
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { useBudgetAllocations, useVendorPayments } from "@/lib/store"
import { useBillingX, useExpensesX } from "@/lib/store/ops"
import { PaymentStatus } from "@/types"
import { fmtCompact, fmtMoney, fmtPct, monthKey, monthLabel } from "@/features/ops-kit/format"
import { Card, CardRow, ChartTooltip, Empty, Kpi, KpiGrid, KpiSkeleton, Page, ResponsiveTable, useReady } from "@/features/ops-kit/ui"
import { allocationRows, isCounted } from "./derive"

const axis = { fontSize: 12, fill: "var(--color-text-tertiary)" }

export function ProfitLossView() {
  const ready = useReady()
  const billing = useBillingX((s) => s.items)
  const expenses = useExpensesX((s) => s.items)
  const vendorPays = useVendorPayments((s) => s.items)
  const allocs = useBudgetAllocations((s) => s.items)

  const bySite = useMemo(() => {
    const rows = allocationRows(allocs, expenses)
    return rows.map((r) => {
      const revenue = billing.filter((b) => b.siteName === r.siteName && b.status !== "Cancelled").reduce((s, b) => s + b.amount, 0)
      const cost = r.actual
      return { site: r.siteName, revenue, cost, profit: revenue - cost, margin: revenue ? ((revenue - cost) / revenue) * 100 : 0 }
    })
  }, [allocs, expenses, billing])

  const total = useMemo(() => {
    const revenue = bySite.reduce((s, r) => s + r.revenue, 0)
    const cost = bySite.reduce((s, r) => s + r.cost, 0)
    return { revenue, cost, profit: revenue - cost, margin: revenue ? ((revenue - cost) / revenue) * 100 : 0 }
  }, [bySite])

  const monthly = useMemo(() => {
    const map = new Map<string, { revenue: number; cost: number }>()
    const row = (k: string) => map.get(k) ?? { revenue: 0, cost: 0 }
    billing.filter((b) => b.status !== "Cancelled").forEach((b) => { const k = monthKey(b.issuedDate); map.set(k, { ...row(k), revenue: row(k).revenue + b.amount }) })
    expenses.filter(isCounted).forEach((e) => { const k = monthKey(e.date); map.set(k, { ...row(k), cost: row(k).cost + e.amount }) })
    vendorPays.filter((p) => p.status === PaymentStatus.Paid).forEach((p) => { const k = monthKey(p.paidDate ?? p.dueDate); map.set(k, { ...row(k), cost: row(k).cost + p.amount }) })
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => ({ key: k, month: monthLabel(k), Revenue: v.revenue, Costs: v.cost, Profit: v.revenue - v.cost }))
  }, [billing, expenses, vendorPays])

  return (
    <Page title="Profit and loss" description="Revenue from invoices against costs recorded in expenses, vendor payments and site budgets.">
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Revenue (billed)" value={fmtMoney(total.revenue)} icon={RiArrowUpLine} />
          <Kpi label="Costs to date" value={fmtMoney(total.cost)} icon={RiArrowDownLine} />
          <Kpi label="Net profit" value={fmtMoney(total.profit)} icon={RiMoneyDollarCircleLine} tone={total.profit < 0 ? "danger" : "default"} />
          <Kpi label="Margin" value={fmtPct(total.margin)} icon={RiPercentLine} tone={total.margin < 0 ? "danger" : "default"} />
        </KpiGrid>
      )}
      <Card title="Monthly revenue and costs" actions={<span className="text-caption-1-medium text-text-tertiary">From invoices, approved expenses and paid vendor bills</span>}>
        {monthly.length === 0 ? <Empty title="No transactions yet" /> : (
          <div className="h-72 w-full" role="img" aria-label="Monthly revenue, costs and profit">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthly} margin={{ left: 0, right: 8, top: 8 }}>
                <CartesianGrid stroke="var(--color-chart-track)" vertical={false} />
                <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => fmtCompact(v)} tick={axis} axisLine={false} tickLine={false} width={60} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Revenue" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Costs" fill="var(--color-chart-3)" radius={[6, 6, 0, 0]} />
                <Line dataKey="Profit" stroke="var(--color-chart-5)" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
      <Card title="Profitability by site">
        {bySite.length === 0 ? <Empty title="No sites with budgets" /> : (
          <ResponsiveTable
            label="Profitability by site"
            rows={bySite}
            rowKey={(r) => r.site}
            columns={[
              { key: "s", header: "Site", cell: (r) => <span className="text-body-medium">{r.site}</span> },
              { key: "r", header: "Revenue", cell: (r) => fmtMoney(r.revenue) },
              { key: "c", header: "Costs", cell: (r) => fmtMoney(r.cost) },
              { key: "p", header: "Profit", cell: (r) => <span className={r.profit < 0 ? "text-text-error-primary" : ""}>{fmtMoney(r.profit)}</span> },
              { key: "m", header: "Margin", cell: (r) => fmtPct(r.margin) },
            ]}
            card={(r) => (<div><div className="mb-1 text-body-medium text-text-primary">{r.site}</div><CardRow label="Revenue">{fmtMoney(r.revenue)}</CardRow><CardRow label="Costs">{fmtMoney(r.cost)}</CardRow><CardRow label="Profit">{fmtMoney(r.profit)}</CardRow><CardRow label="Margin">{fmtPct(r.margin)}</CardRow></div>)}
          />
        )}
      </Card>
    </Page>
  )
}
