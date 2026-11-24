"use client"

import {
  RiCoinsLine,
  RiHandCoinLine,
  RiMapPin2Line,
  RiPulseLine,
  RiTaskLine,
  RiTeamLine,
  RiToolsLine,
  RiWalletLine,
} from "@remixicon/react"
import { StatCard } from "@/features/shared/stat-card"
import { formatCurrency } from "@/features/shared/format"
import type { DashboardData } from "./dashboard-view"

const trend = (v?: number, invert = false) => (v == null ? undefined : { value: v, positive: invert ? v <= 0 : v >= 0 })

export function OverviewStats({ data }: { data: DashboardData }) {
  const money = (n: number) => formatCurrency(n, { compact: true })
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard title="Active sites" value={data.sites.active} icon={RiMapPin2Line} description={`of ${data.sites.total} total sites`} />
      <StatCard title="Projects in progress" value={data.projects.inProgress} icon={RiToolsLine} description={`of ${data.projects.total} projects`} />
      <StatCard title="Workers deployed" value={data.workers.assigned} icon={RiTeamLine} description={`of ${data.workers.total} on the roster`} />
      <StatCard title="Open tasks" value={data.openTaskCount} icon={RiTaskLine} description="across tasks and projects" />
      <StatCard title="Billed" value={money(data.billed)} icon={RiHandCoinLine} trend={trend(data.billedDelta)} description="invoiced in range" />
      <StatCard title="Collected" value={money(data.collected)} icon={RiWalletLine} description="paid invoices in range" />
      <StatCard title="Expenses" value={money(data.spent)} icon={RiCoinsLine} trend={trend(data.spentDelta, true)} description="recorded in range" />
      <StatCard title="Net position" value={money(data.net)} icon={RiPulseLine} description="billed minus expenses" />
    </div>
  )
}
