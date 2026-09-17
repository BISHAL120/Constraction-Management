"use client"

import { useState, useMemo } from "react"
import { SearchInput } from "@/features/shared/search-input"
import { FilterBar } from "@/features/shared/filter-bar"
import { EmptyState } from "@/features/shared/empty-state"
import { SiteCard } from "./site-card"
import { SiteStatus } from "@/types"
import { MapPin } from "lucide-react"
import type { Site } from "@/types/sites"

const statusFilters = [
  { label: "All", value: "all" },
  { label: "Under Construction", value: SiteStatus.UnderConstruction },
  { label: "Planning", value: SiteStatus.Planning },
  { label: "Completed", value: SiteStatus.Completed },
  { label: "On Hold", value: SiteStatus.OnHold },
]

interface SiteListProps {
  sites: Site[]
}

export function SiteList({ sites }: SiteListProps) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")

  const filtered = useMemo(() => {
    return sites.filter((site) => {
      const matchesSearch =
        !search ||
        site.name.toLowerCase().includes(search.toLowerCase()) ||
        site.city.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = filter === "all" || site.status === filter
      return matchesSearch && matchesFilter
    })
  }, [sites, search, filter])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput placeholder="Search sites..." value={search} onChange={setSearch} />
        <FilterBar options={statusFilters} selected={filter} onChange={setFilter} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No sites found"
          description="Try adjusting your search or filter criteria."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((site) => (
            <SiteCard key={site.id} site={site} />
          ))}
        </div>
      )}
    </div>
  )
}
