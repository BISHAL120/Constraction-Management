"use client"

import { useState, useMemo } from "react"
import { FilterBar } from "@/features/shared/filter-bar"
import { EmptyState } from "@/features/shared/empty-state"
import { PropertyCard } from "./property-card"
import { UnitStatus } from "@/types"
import { Building2 } from "lucide-react"
import type { PropertyUnit } from "@/types/properties"

const statusFilters = [
  { label: "All", value: "all" },
  { label: "Available", value: UnitStatus.Available },
  { label: "Booked", value: UnitStatus.Booked },
  { label: "Sold", value: UnitStatus.Sold },
  { label: "Rented", value: UnitStatus.Rented },
]

interface PropertyListProps {
  units: PropertyUnit[]
}

export function PropertyList({ units }: PropertyListProps) {
  const [filter, setFilter] = useState("all")

  const filtered = useMemo(() => {
    if (filter === "all") return units
    return units.filter((u) => u.status === filter)
  }, [units, filter])

  return (
    <div className="space-y-4">
      <FilterBar options={statusFilters} selected={filter} onChange={setFilter} />
      {filtered.length === 0 ? (
        <EmptyState icon={Building2} title="No units found" description="No units match the selected status." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((unit) => (
            <PropertyCard key={unit.id} unit={unit} />
          ))}
        </div>
      )}
    </div>
  )
}
