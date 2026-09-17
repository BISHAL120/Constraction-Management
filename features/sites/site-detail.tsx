"use client"

import { MapPin, CalendarDays, DollarSign, Users, Construction } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { StatCard } from "@/features/shared/stat-card"
import { SiteStatusBadge } from "./site-status-badge"
import { SiteProjectCard } from "./site-project-card"
import type { Site } from "@/types/sites"
import type { Project } from "@/types/projects"
import type { Worker } from "@/types/workers"

interface SiteDetailProps {
  site: Site
  projects: Project[]
  allWorkers: Worker[]
}

export function SiteDetail({ site, projects, allWorkers }: SiteDetailProps) {
  const budgetUtilization = Math.round((site.spent / site.budget) * 100)
  const totalWorkersOnSite = site.projectIds.reduce((count, pid) => {
    const project = projects.find((p) => p.id === pid)
    if (!project) return count
    return count + project.workerIds.length
  }, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-semibold">{site.name}</h1>
            <SiteStatusBadge status={site.status} />
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            <span>{site.address}, {site.city}, {site.state}</span>
          </div>
          <p className="max-w-3xl text-sm text-muted-foreground">{site.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Projects" value={projects.length} icon={Construction} />
        <StatCard title="Total Workers" value={totalWorkersOnSite} icon={Users} />
        <StatCard title="Total Budget" value={`S$${(site.budget / 1000000).toFixed(1)}M`} icon={DollarSign} />
        <StatCard title="Start Date" value={site.startDate} icon={CalendarDays} />
      </div>

      {site.status !== "Completed" && site.status !== "Handed Over" && (
        <div className="space-y-3 rounded-xl border p-4">
          <h3 className="text-sm font-medium">Site Progress</h3>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{site.progress}% complete</span>
            <span>Est. completion: {site.estimatedEndDate}</span>
          </div>
          <Progress value={site.progress} className="h-3" />
        </div>
      )}

      <div className="space-y-3 rounded-xl border p-4">
        <h3 className="text-sm font-medium">Budget Utilisation</h3>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>S${site.spent.toLocaleString()} spent of S${site.budget.toLocaleString()}</span>
          <span>{budgetUtilization}% utilised</span>
        </div>
        <Progress value={budgetUtilization} className="h-3" />
      </div>

      <div className="space-y-4">
        <h2 className="font-heading text-lg font-semibold">Projects on This Site</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const projectWorkers = allWorkers.filter((w) =>
              project.workerIds.includes(w.id)
            )
            return (
              <SiteProjectCard
                key={project.id}
                project={project}
                workers={projectWorkers}
              />
            )
          })}
          {projects.length === 0 && (
            <p className="col-span-full py-8 text-center text-sm text-muted-foreground">
              No projects assigned to this site yet.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
