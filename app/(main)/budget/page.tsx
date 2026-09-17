"use client"

import { PageHeader } from "@/features/shared/page-header"
import { BudgetOverview } from "@/features/budget/budget-overview"
import { ExpenseChart } from "@/features/budget/expense-chart"
import { profitLossData, budgetSummary, expensesData } from "@/constants/budget"
import { ProfitLossCard } from "@/features/budget/profit-loss-card"

export default function BudgetPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Budget" description="Budget allocation and financial overview" />
      <BudgetOverview summary={budgetSummary} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ExpenseChart expenses={expensesData} />
        <ProfitLossCard data={profitLossData} />
      </div>
    </div>
  )
}
