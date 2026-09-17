"use client"

import { PageHeader } from "@/features/shared/page-header"
import { ProfitLossCard } from "@/features/budget/profit-loss-card"
import { DataTable } from "@/features/shared/data-table"
import { budgetAllocations, profitLossData } from "@/constants/budget"
import { Progress } from "@/components/ui/progress"

export default function ProfitLossPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Profit & Loss" description="Profitability analysis per site and project" />
      <ProfitLossCard data={profitLossData} />

      <div className="rounded-xl border p-4">
        <h3 className="mb-4 text-sm font-medium">Budget Allocation by Site</h3>
        <div className="space-y-3">
          {budgetAllocations.map((item) => (
            <div key={item.siteName} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{item.siteName}</span>
                <span className="text-muted-foreground">
                  ${item.spent.toLocaleString()} / ${item.budget.toLocaleString()}
                </span>
              </div>
              <Progress value={item.utilization} className="h-2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
