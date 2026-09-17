"use client"

import { MapPin, HardHat, Users, DollarSign } from "lucide-react"
import { StatCard } from "@/features/shared/stat-card"

interface SiteStatsProps {
  totalSites: number
  activeProjects: number
  totalWorkers: number
  totalBudget: number
}

export function SiteStats({ totalSites, activeProjects, totalWorkers, totalBudget }: SiteStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard title="Total Sites" value={totalSites} icon={MapPin} />
      <StatCard title="Active Projects" value={activeProjects} icon={HardHat} />
      <StatCard title="Workers Deployed" value={totalWorkers} icon={Users} />
      <StatCard title="Total Budget" value={`S$${(totalBudget / 1000000).toFixed(1)}M`} icon={DollarSign} />
    </div>
  )
}
