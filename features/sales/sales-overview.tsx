"use client"

import { useMemo } from "react"
import { RiFilter3Line, RiLineChartLine, RiMoneyDollarCircleLine, RiPercentLine } from "@remixicon/react"
import { useBookings, useInstallmentPlans, useProperties } from "@/lib/store"
import { useLeads } from "@/lib/store/commercial"
import { PaymentStatus, UnitStatus } from "@/types"
import { SimpleBar, SimpleLine } from "@/features/commercial/chart"
import { fmtMoney, fmtMoneyCompact } from "@/features/commercial/lib"
import { Card, SectionTitle, StatTile } from "@/features/commercial/ui"
import { LEAD_STAGES } from "./lead-board"

const STAGE_PROB: Record<string, number> = { lead: 0.05, contacted: 0.15, "site-visit": 0.3, negotiation: 0.55, booked: 0.85, contracted: 0.95, handover: 1 }

export function useSalesStats() {
  const bookings = useBookings((s) => s.items)
  const plans = useInstallmentPlans((s) => s.items)
  const leads = useLeads((s) => s.items)
  const units = useProperties((s) => s.items)

  return useMemo(() => {
    const live = bookings.filter((b) => b.status !== "cancelled")
    const sales = live.reduce((a, b) => a + b.totalPrice, 0)
    const collected = plans.filter((p) => p.status === PaymentStatus.Paid).reduce((a, p) => a + p.amount, 0)
    const closed = leads.filter((l) => ["booked", "contracted", "handover"].includes(l.stage)).length
    const rate = leads.length ? Math.round((closed / leads.length) * 100) : 0
    const sold = units.filter((u) => [UnitStatus.Sold, UnitStatus.Booked].includes(u.status)).length
    return { live, sales, collected, rate, sold }
  }, [bookings, plans, leads, units])
}

export function SalesOverview() {
  const s = useSalesStats()
  const leads = useLeads((x) => x.items)
  const plans = useInstallmentPlans((x) => x.items)

  const funnel = useMemo(
    () => LEAD_STAGES.map((st, i) => ({ stage: st.title, count: leads.filter((l) => LEAD_STAGES.findIndex((x) => x.key === l.stage) >= i).length })),
    [leads],
  )
  const forecast = useMemo(() => {
    const now = new Date()
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
      return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: d.toLocaleString("en-US", { month: "short" }) }
    })
    const weighted = leads.filter((l) => l.stage !== "handover").reduce((a, l) => a + l.budget * (STAGE_PROB[l.stage] ?? 0), 0)
    return months.map((m, i) => ({
      month: m.label,
      collections: plans.filter((p) => p.status !== PaymentStatus.Paid && p.status !== PaymentStatus.Cancelled && (p.dueDate.slice(0, 7) === m.key || (i === 0 && p.dueDate.slice(0, 7) < m.key))).reduce((a, p) => a + p.amount, 0),
      pipeline: Math.round((weighted / 6) * (i < 3 ? 1.2 : 0.8)),
    }))
  }, [leads, plans])

  const weightedTotal = leads.reduce((a, l) => a + l.budget * (STAGE_PROB[l.stage] ?? 0), 0)

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Sales value" value={fmtMoneyCompact(s.sales)} hint={`${s.live.length} bookings`} icon={RiMoneyDollarCircleLine} />
        <StatTile label="Collected" value={fmtMoneyCompact(s.collected)} icon={RiLineChartLine} />
        <StatTile label="Conversion" value={`${s.rate}%`} hint="Leads booked or beyond" icon={RiPercentLine} />
        <StatTile label="Weighted pipeline" value={fmtMoneyCompact(weightedTotal)} icon={RiFilter3Line} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Conversion funnel" hint="Leads that reached each stage or later" />
          <SimpleBar data={funnel} xKey="stage" yKey="count" colorByIndex />
        </Card>
        <Card>
          <SectionTitle title="Sales forecast" hint="Expected collections vs weighted pipeline, next 6 months" />
          <SimpleLine data={forecast} xKey="month" lines={[{ key: "collections", name: "Collections" }, { key: "pipeline", name: "Weighted pipeline" }]} format={fmtMoneyCompact} />
          <p className="mt-2 text-caption-1-medium text-text-secondary">Overdue amounts roll into the current month. Total weighted pipeline {fmtMoney(Math.round(weightedTotal))}.</p>
        </Card>
      </div>
    </div>
  )
}
