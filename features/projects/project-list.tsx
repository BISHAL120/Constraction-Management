"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmptyState } from "@/features/shared/empty-state"
import { SearchInput } from "@/features/shared/search-input"
import { WorkType } from "@/types"
import type { Project } from "@/types/projects"
import { HardHat } from "lucide-react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { ProjectCard } from "./project-card"

const workTypeFilters = [
  { label: "All Work Types", value: "all" },
  { label: "Construction", value: WorkType.Construction },
  { label: "Plumbing", value: WorkType.Plumbing },
  { label: "Electrical", value: WorkType.Electrical },
  { label: "Interior Design", value: WorkType.Interior },
  { label: "Landscaping", value: WorkType.Landscaping },
  { label: "Painting", value: WorkType.Painting },
  { label: "Roofing", value: WorkType.Roofing },
  { label: "HVAC", value: WorkType.HVAC },
]

interface ProjectListProps {
  projects: Project[]
}

export function ProjectList({ projects }: ProjectListProps) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<string>("all")

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        !search ||
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        project.siteName.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = filter === "all" || project.workType === filter
      return matchesSearch && matchesFilter
    })
  }, [projects, search, filter])

  const handleAction = (
    action: "view" | "edit" | "quickEdit",
    project: Project
  ) => {
    if (action === "view") {
      router.push(`/projects/${project.id}`)
    } else if (action === "edit") {
      router.push(`/projects/${project.id}/edit`)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          placeholder="Search projects..."
          value={search}
          onChange={setSearch}
        />
        <Select value={filter} onValueChange={(val) => setFilter(val ?? "all")}>
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Filter by work type" />
          </SelectTrigger>
          <SelectContent>
            {workTypeFilters.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={HardHat}
          title="No projects found"
          description="Try adjusting your search or filter criteria."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onAction={handleAction}
            />
          ))}
        </div>
      )}
    </div>
  )
}
