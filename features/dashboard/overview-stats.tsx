"use client"

import { DollarSign, MapPin, HardHat, Users } from "lucide-react"
import { StatCard } from "@/features/shared/stat-card"
import type { DashboardStats } from "@/types/dashboard"

interface OverviewStatsProps {
  stats: DashboardStats
}

export function OverviewStats({ stats }: OverviewStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Sites"
        value={stats.totalSites}
        icon={MapPin}
        trend={{ value: stats.sitesTrend, positive: stats.sitesTrend > 0 }}
      />
      <StatCard
        title="Active Projects"
        value={stats.activeProjects}
        icon={HardHat}
        trend={{ value: stats.projectsTrend, positive: stats.projectsTrend > 0 }}
      />
      <StatCard
        title="Total Workers"
        value={stats.totalWorkers}
        icon={Users}
        trend={{ value: Math.abs(stats.workersTrend), positive: stats.workersTrend > 0 }}
      />
      <StatCard
        title="Monthly Revenue"
        value={`S$${(stats.monthlyRevenue / 1000).toFixed(1)}k`}
        icon={DollarSign}
        trend={{ value: stats.revenueTrend, positive: stats.revenueTrend > 0 }}
      />
    </div>
  )
}
