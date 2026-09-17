"use client"

import { DollarSign, TrendingDown, Receipt, Banknote } from "lucide-react"
import { StatCard } from "@/features/shared/stat-card"
import type { BudgetSummary } from "@/types/budget"

interface BudgetOverviewProps {
  summary: BudgetSummary
}

export function BudgetOverview({ summary }: BudgetOverviewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard title="Total Budget" value={`S$${(summary.totalBudget / 1000000).toFixed(1)}M`} icon={DollarSign} />
      <StatCard title="Total Spent" value={`S$${(summary.totalSpent / 1000000).toFixed(1)}M`} icon={TrendingDown} />
      <StatCard title="Billed" value={`S$${(summary.totalBilled / 1000000).toFixed(1)}M`} icon={Receipt} />
      <StatCard title="Collected" value={`S$${(summary.totalCollected / 1000000).toFixed(1)}M`} icon={Banknote} />
    </div>
  )
}
