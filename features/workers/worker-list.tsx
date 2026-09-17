"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { SearchInput } from "@/features/shared/search-input"
import { FilterBar } from "@/features/shared/filter-bar"
import { EmptyState } from "@/features/shared/empty-state"
import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import { WorkerRole } from "@/types"
import { Users } from "lucide-react"
import type { Worker } from "@/types/workers"

const roleFilters = [
  { label: "All Roles", value: "all" },
  ...Object.values(WorkerRole).map((r) => ({ label: r, value: r })),
]

const statusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  available: "success",
  assigned: "info",
  "on-leave": "warning",
  inactive: "neutral",
}

interface WorkerListProps {
  workers: Worker[]
}

export function WorkerList({ workers }: WorkerListProps) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")

  const filtered = useMemo(() => {
    return workers.filter((w) => {
      const matchesSearch =
        !search ||
        w.name.toLowerCase().includes(search.toLowerCase()) ||
        w.role.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = filter === "all" || w.role === filter
      return matchesSearch && matchesFilter
    })
  }, [workers, search, filter])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput placeholder="Search workers..." value={search} onChange={setSearch} />
        <FilterBar options={roleFilters} selected={filter} onChange={setFilter} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No workers found" description="Try adjusting your search or filter." />
      ) : (
        <DataTable
          columns={[
            { key: "name", label: "Name", render: (w: Worker) => (
              <Link href={`/workers/${w.id}`} className="font-medium hover:underline">
                {w.name}
              </Link>
            )},
            { key: "role", label: "Role" },
            { key: "currentSite", label: "Site" },
            { key: "teamName", label: "Team" },
            { key: "dailyWage", label: "Daily Wage", render: (w: Worker) => `S$${w.dailyWage}` },
            { key: "status", label: "Status", render: (w: Worker) => (
              <StatusBadge label={w.status} variant={statusVariant[w.status]} />
            )},
          ]}
          data={filtered}
          keyExtractor={(w) => w.id}
        />
      )}
    </div>
  )
}
