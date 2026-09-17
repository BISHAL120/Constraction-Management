"use client"

import { useState, useMemo } from "react"
import { FilterBar } from "@/features/shared/filter-bar"
import { DataTable } from "@/features/shared/data-table"
import type { Expense } from "@/types/budget"

const categoryFilters = [
  { label: "All", value: "all" },
  { label: "Labor", value: "Labor" },
  { label: "Materials", value: "Materials" },
  { label: "Equipment", value: "Equipment" },
  { label: "Subcontractor", value: "Subcontractor" },
  { label: "Utilities", value: "Utilities" },
]

interface ExpenseListProps {
  expenses: Expense[]
}

export function ExpenseList({ expenses }: ExpenseListProps) {
  const [filter, setFilter] = useState("all")

  const filtered = useMemo(() => {
    if (filter === "all") return expenses
    return expenses.filter((e) => e.category === filter)
  }, [expenses, filter])

  return (
    <div className="space-y-4">
      <FilterBar options={categoryFilters} selected={filter} onChange={setFilter} />
      <DataTable
        columns={[
          { key: "date", label: "Date" },
          { key: "category", label: "Category" },
          { key: "description", label: "Description" },
          { key: "siteName", label: "Site" },
          { key: "amount", label: "Amount", render: (e: Expense) => `S$${e.amount.toLocaleString()}` },
        ]}
        data={filtered}
        keyExtractor={(e) => e.id}
      />
    </div>
  )
}
