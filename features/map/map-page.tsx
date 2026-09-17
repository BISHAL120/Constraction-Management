"use client"

import { useState, useMemo } from "react"
import { WorkType, ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"
import { projectsData } from "@/constants/projects"
import { ProjectMapView } from "@/features/map/project-map-view"
import { cn } from "@/lib/utils"
import {
  HardHat,
  Droplets,
  Zap,
  Palette,
  Paintbrush,
  TreeDeciduous,
  Building as RoofingIcon,
  Wind,
  MapPin,
  DollarSign,
  CalendarDays,
  Clock,
  Users,
} from "lucide-react"

const categoryConfig: Record<
  WorkType,
  { icon: typeof HardHat; color: string }
> = {
  [WorkType.Construction]: { icon: HardHat, color: "#3b82f6" },
  [WorkType.Plumbing]: { icon: Droplets, color: "#06b6d4" },
  [WorkType.Electrical]: { icon: Zap, color: "#eab308" },
  [WorkType.Interior]: { icon: Palette, color: "#ec4899" },
  [WorkType.Painting]: { icon: Paintbrush, color: "#f97316" },
  [WorkType.Landscaping]: { icon: TreeDeciduous, color: "#22c55e" },
  [WorkType.Roofing]: { icon: RoofingIcon, color: "#8b5cf6" },
  [WorkType.HVAC]: { icon: Wind, color: "#ef4444" },
}

function getCategoryCounts(projects: Project[]) {
  const counts: Record<string, { count: number; projects: Project[] }> = {}
  for (const p of projects) {
    const key = p.workType
    if (!counts[key]) counts[key] = { count: 0, projects: [] }
    counts[key].count++
    counts[key].projects.push(p)
  }
  return counts
}

type FilterMode = "all" | WorkType

const statusStyles: Record<ProjectStatus, string> = {
  [ProjectStatus.NotStarted]: "bg-neutral-100 text-neutral-600",
  [ProjectStatus.InProgress]: "bg-blue-100 text-blue-600",
  [ProjectStatus.OnHold]: "bg-amber-100 text-amber-600",
  [ProjectStatus.Completed]: "bg-green-100 text-green-600",
  [ProjectStatus.Cancelled]: "bg-red-100 text-red-600",
}

export function MapPage() {
  const [filter, setFilter] = useState<FilterMode>("all")
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)

  const categoryCounts = useMemo(() => getCategoryCounts(projectsData), [])

  const filteredProjects = useMemo(() => {
    if (filter === "all") return projectsData
    return projectsData.filter((p) => p.workType === filter)
  }, [filter])

  const categoryProjects = useMemo(
    () => (filter !== "all" ? filteredProjects : undefined),
    [filter, filteredProjects],
  )

  const selectedProject = useMemo(
    () => projectsData.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId],
  )

  const handleCategoryClick = (workType: FilterMode) => {
    setFilter(workType)
    setSelectedProjectId(null)
  }

  const handleProjectCardClick = (projectId: string) => {
    setSelectedProjectId((prev) => (prev === projectId ? null : projectId))
  }

  const handleMarkerSelect = (id: string | null) => {
    setSelectedProjectId(id)
  }

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Category filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleCategoryClick("all")}
          className={cn(
            "flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
            filter === "all"
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-background hover:bg-accent",
          )}
        >
          All Projects
          <span className="rounded-full bg-foreground/10 px-1.5 py-0.5 text-xs tabular-nums">
            {projectsData.length}
          </span>
        </button>

        {Object.entries(categoryConfig).map(([workType, config]) => {
          const data = categoryCounts[workType]
          if (!data) return null
          const Icon = config.icon
          const isActive = filter === workType

          return (
            <button
              key={workType}
              type="button"
              onClick={() => handleCategoryClick(workType as WorkType)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                isActive
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background hover:bg-accent",
              )}
            >
              <Icon className="size-4" />
              {workType}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs tabular-nums",
                  isActive
                    ? "bg-background/20 text-background"
                    : "bg-foreground/10",
                )}
              >
                {data.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Main content: cards + map */}
      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Project cards sidebar */}
        <div className="flex w-80 shrink-0 flex-col overflow-hidden rounded-xl border bg-background">
          <div className="border-b p-3">
            <h2 className="font-semibold">
              {filter === "all"
                ? "All Projects"
                : filter}
            </h2>
            <p className="text-xs text-muted-foreground">
              {filteredProjects.length} project
              {filteredProjects.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            <div className="space-y-2">
              {filteredProjects.map((project) => {
                const isSelected = selectedProjectId === project.id
                const config = categoryConfig[project.workType as WorkType]
                const Icon = config?.icon || MapPin

                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => handleProjectCardClick(project.id)}
                    className={cn(
                      "flex w-full flex-col gap-2 rounded-lg border p-3 text-left transition-colors",
                      isSelected
                        ? "border-foreground bg-accent/30"
                        : "border-border hover:bg-accent/50",
                    )}
                  >
                    {/* Card header */}
                    <div className="flex items-start gap-3">
                      <div
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${config?.color}18` }}
                      >
                        <Icon
                          className="size-5"
                          style={{ color: config?.color }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium">
                            {project.name}
                          </p>
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                              statusStyles[project.status],
                            )}
                          >
                            {project.status}
                          </span>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3 shrink-0" />
                          <span className="truncate">{project.location}</span>
                        </p>
                      </div>
                    </div>

                    {/* Card details row */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <DollarSign className="size-3" />
                        S${(project.budget / 1000).toFixed(0)}k
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarDays className="size-3" />
                        {project.startDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {project.progress}%
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="size-3" />
                        {project.teamName}
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className="h-full rounded-full bg-foreground/60 transition-all"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Selected project detail footer */}
          {selectedProject && (
            <div className="border-t p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Selected
              </p>
              <p className="truncate text-sm font-medium">
                {selectedProject.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {selectedProject.location}
              </p>
            </div>
          )}
        </div>

        {/* Map */}
        <div className="h-[400px] w-full shrink-0">
          <ProjectMapView
            projects={filteredProjects}
            selectedProjectId={selectedProjectId}
            onProjectSelect={handleMarkerSelect}
            categoryProjects={categoryProjects}
          />
        </div>
      </div>
    </div>
  )
}
