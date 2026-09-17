"use client"

import { useState, useMemo } from "react"
import { FilterBar } from "@/features/shared/filter-bar"
import { EmptyState } from "@/features/shared/empty-state"
import { TeamCard } from "./team-card"
import { WorkType } from "@/types"
import { Users } from "lucide-react"
import type { Team } from "@/types/team"

const workTypeFilters = [
  { label: "All Teams", value: "all" },
  { label: "Construction", value: WorkType.Construction },
  { label: "Plumbing", value: WorkType.Plumbing },
  { label: "Electrical", value: WorkType.Electrical },
  { label: "Interior", value: WorkType.Interior },
  { label: "Landscaping", value: WorkType.Landscaping },
]

interface TeamListProps {
  teams: Team[]
}

export function TeamList({ teams }: TeamListProps) {
  const [filter, setFilter] = useState("all")

  const filtered = useMemo(() => {
    if (filter === "all") return teams
    return teams.filter((t) => t.workType === filter)
  }, [teams, filter])

  return (
    <div className="space-y-4">
      <FilterBar options={workTypeFilters} selected={filter} onChange={setFilter} />
      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No teams found" description="No teams match the selected work type." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>
      )}
    </div>
  )
}
