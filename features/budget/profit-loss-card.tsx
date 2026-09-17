"use client"

import { Progress } from "@/components/ui/progress"
import type { ProfitLossData } from "@/types/budget"

interface ProfitLossCardProps {
  data: ProfitLossData[]
}

export function ProfitLossCard({ data }: ProfitLossCardProps) {
  const latest = data[data.length - 1]
  return (
    <div className="rounded-xl border p-4">
      <h3 className="mb-4 text-sm font-medium">Profit & Loss Summary</h3>
      <div className="space-y-4">
        {data.map((item) => (
          <div key={item.month} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{item.month}</span>
              <span className={item.profit >= 0 ? "text-emerald-600" : "text-red-600"}>
                ${item.profit.toLocaleString()}
              </span>
            </div>
            <Progress value={item.margin} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Rev: ${item.revenue.toLocaleString()}</span>
              <span>Exp: ${item.expenses.toLocaleString()}</span>
              <span>{item.margin}% margin</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
