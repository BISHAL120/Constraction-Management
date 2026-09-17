"use client"

import { useState, useMemo } from "react"
import { Users, Building2, DollarSign, TrendingUp } from "lucide-react"
import { SearchInput } from "@/features/shared/search-input"
import { FilterBar } from "@/features/shared/filter-bar"
import { StatCard } from "@/features/shared/stat-card"
import { EmptyState } from "@/features/shared/empty-state"
import { ClientCard } from "./client-card"
import type { Client } from "@/types/clients"

const statusFilters = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Lead", value: "lead" },
]

interface ClientListProps {
  clients: Client[]
}

export function ClientList({ clients }: ClientListProps) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")

  const activeCount = clients.filter((c) => c.status === "active").length
  const leadCount = clients.filter((c) => c.status === "lead").length
  const totalRevenue = clients.reduce((sum, c) => sum + c.totalSpent, 0)

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      const matchesSearch =
        !search ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.companyName.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = filter === "all" || c.status === filter
      return matchesSearch && matchesFilter
    })
  }, [clients, search, filter])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Clients" value={clients.length} icon={Users} />
        <StatCard title="Active Clients" value={activeCount} icon={Building2} trend={{ value: Math.round((activeCount / clients.length) * 100), positive: true }} />
        <StatCard title="Leads" value={leadCount} icon={TrendingUp} />
        <StatCard title="Total Revenue" value={`S$${(totalRevenue / 1000000).toFixed(1)}M`} icon={DollarSign} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput placeholder="Search clients..." value={search} onChange={setSearch} />
        <FilterBar options={statusFilters} selected={filter} onChange={setFilter} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Building2} title="No clients found" description="Try adjusting your search or filter criteria." />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      )}
    </div>
  )
}
