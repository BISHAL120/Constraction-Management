"use client"

import { PageHeader } from "@/features/shared/page-header"
import { ExpenseList } from "@/features/budget/expense-list"
import { expensesData } from "@/constants/budget"

export default function ExpensesPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Expenses" description="Track labor, material, and operational costs" />
      <ExpenseList expenses={expensesData} />
    </div>
  )
}
