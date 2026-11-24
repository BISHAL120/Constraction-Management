"use client"

import { useMemo } from "react"
import Link from "next/link"
import { RiAlarmWarningLine, RiBox3Line, RiFileList3Line, RiMoneyDollarCircleLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { useMaterials, usePurchaseOrders } from "@/lib/store"
import { useBudgetLines, useExpensesX, useRequisitions } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import { addDaysISO, fmtMoney, fmtNum, todayISO } from "@/features/ops-kit/format"
import { useActor } from "@/features/ops-kit/hooks"
import { Card, CardRow, Empty, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, ProgressBarLite, ResponsiveTable, Tag, useReady } from "@/features/ops-kit/ui"
import { stockLevel } from "./inventory"

export function MaterialsOverview() {
  const ready = useReady()
  const can = useCan()
  const actor = useActor()
  const materials = useMaterials((s) => s.items)
  const pos = usePurchaseOrders((s) => s.items)
  const expenses = useExpensesX((s) => s.items)
  const lines = useBudgetLines((s) => s.items)
  const reqs = useRequisitions()

  const low = useMemo(() => materials.filter((m) => stockLevel(m) !== "ok"), [materials])
  const stats = useMemo(() => ({
    value: materials.reduce((s, m) => s + m.stock * m.unitPrice, 0),
    openPo: pos.filter((p) => p.status === "pending" || p.status === "approved").length,
    pendingReq: reqs.items.filter((r) => r.status === "pending").length,
  }), [materials, pos, reqs.items])

  const usage = useMemo(() => {
    const sites = Array.from(new Set(lines.map((l) => l.siteName)))
    return sites.map((site) => {
      const budget = lines.filter((l) => l.siteName === site && l.category === "Materials").reduce((s, l) => s + l.budget, 0)
      const spent = expenses.filter((e) => e.siteName === site && e.category === "Materials" && e.status !== "rejected").reduce((s, e) => s + e.amount, 0)
      const committed = pos.filter((p) => p.siteName === site && (p.status === "pending" || p.status === "approved")).reduce((s, p) => s + p.total, 0)
      const onHand = materials.filter((m) => m.siteName === site).reduce((s, m) => s + m.stock * m.unitPrice, 0)
      return { site, budget, spent, committed, onHand, pct: budget ? ((spent + committed) / budget) * 100 : 0 }
    }).filter((u) => u.budget > 0)
  }, [lines, expenses, pos, materials])

  function raise(id: string) {
    const m = materials.find((x) => x.id === id)
    if (!m) return
    const qty = Math.max(m.minStock * 2 - m.stock, 1)
    const r = reqs.add({ materialId: m.id, materialName: m.name, unit: m.unit, quantity: qty, estimatedUnitPrice: m.unitPrice, siteName: m.siteName, requestedBy: actor, requestDate: todayISO(), neededBy: addDaysISO(todayISO(), 7), status: "pending" })
    toast.success(`${r.id} raised`, { description: `Suggested reorder of ${fmtNum(qty)} ${m.unit}.` })
  }

  return (
    <Page title="Materials" description="Stock health, reorder alerts and usage against budget." actions={<Link href="/materials/inventory"><Button variant="secondary">Open inventory</Button></Link>}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Stock value" value={fmtMoney(stats.value)} icon={RiMoneyDollarCircleLine} />
          <Kpi label="Low-stock alerts" value={low.length} icon={RiAlarmWarningLine} tone={low.length ? "danger" : "default"} />
          <Kpi label="Open purchase orders" value={stats.openPo} icon={RiBox3Line} />
          <Kpi label="Requisitions to approve" value={stats.pendingReq} icon={RiFileList3Line} />
        </KpiGrid>
      )}

      <Card title="Reorder alerts" actions={<span className="text-caption-1-medium text-text-tertiary">Suggested qty tops stock up to 2x the reorder point</span>}>
        {!ready ? <ListSkeleton rows={3} /> : low.length === 0 ? <Empty title="All stock above reorder points" /> : (
          <ul className="flex flex-col divide-y divide-separator-border">
            {low.map((m) => (
              <li key={m.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="text-body-medium text-text-primary">{m.name}</div>
                  <div className="text-caption-1-medium text-text-tertiary">{m.siteName} · {fmtNum(m.stock)} {m.unit} on hand, reorder at {fmtNum(m.minStock)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Tag tone={stockLevel(m) === "out" ? "danger" : "warning"}>{stockLevel(m) === "out" ? "Out of stock" : "Low"}</Tag>
                  {can("materials", "create") ? <Button size="small" variant="secondary" onClick={() => raise(m.id)}>Raise requisition</Button> : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Material usage vs budget" actions={<span className="text-caption-1-medium text-text-tertiary">Spend + committed POs against Materials cost codes</span>}>
        {!ready ? <ListSkeleton rows={3} /> : usage.length === 0 ? <Empty title="No material budgets set" description="Add a Materials cost code in Budget." /> : (
          <ResponsiveTable
            label="Material usage vs budget"
            rows={usage}
            rowKey={(u) => u.site}
            columns={[
              { key: "site", header: "Site", cell: (u) => <span className="text-body-medium">{u.site}</span> },
              { key: "budget", header: "Materials budget", cell: (u) => fmtMoney(u.budget) },
              { key: "spent", header: "Spent", cell: (u) => fmtMoney(u.spent) },
              { key: "comm", header: "Committed (POs)", cell: (u) => fmtMoney(u.committed) },
              { key: "onhand", header: "On hand", cell: (u) => fmtMoney(u.onHand) },
              { key: "pct", header: "Used", cell: (u) => <div className="w-32"><ProgressBarLite value={u.pct} tone={u.pct > 100 ? "bad" : u.pct > 85 ? "warn" : "ok"} /><span className="text-caption-1-medium text-text-tertiary">{Math.round(u.pct)}%</span></div> },
            ]}
            card={(u) => (
              <div>
                <div className="mb-2 text-body-medium text-text-primary">{u.site}</div>
                <ProgressBarLite value={u.pct} tone={u.pct > 100 ? "bad" : u.pct > 85 ? "warn" : "ok"} />
                <CardRow label="Budget">{fmtMoney(u.budget)}</CardRow>
                <CardRow label="Spent">{fmtMoney(u.spent)}</CardRow>
                <CardRow label="Committed">{fmtMoney(u.committed)}</CardRow>
                <CardRow label="Used">{Math.round(u.pct)}%</CardRow>
              </div>
            )}
          />
        )}
      </Card>
    </Page>
  )
}
