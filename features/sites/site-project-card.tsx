"use client"

import Link from "next/link"
import { CalendarDays, DollarSign, HardHat } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { WorkTypeBadge } from "@/features/projects/work-type-badge"
import { StatusBadge } from "@/features/shared/status-badge"
import { ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"
import type { Worker } from "@/types/workers"

const statusVariant: Record<ProjectStatus, "success" | "warning" | "danger" | "info" | "neutral"> = {
  [ProjectStatus.NotStarted]: "neutral",
  [ProjectStatus.InProgress]: "warning",
  [ProjectStatus.OnHold]: "danger",
  [ProjectStatus.Completed]: "success",
  [ProjectStatus.Cancelled]: "danger",
}

interface SiteProjectCardProps {
  project: Project
  workers: Worker[]
}

export function SiteProjectCard({ project, workers }: SiteProjectCardProps) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="block rounded-xl border transition-colors hover:bg-accent/50"
    >
      <div className="flex h-32 items-center justify-center rounded-t-xl bg-gradient-to-br from-primary/10 to-primary/5">
        <HardHat className="size-10 text-primary/40" />
      </div>

      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-snug">{project.name}</h3>
            <div className="flex shrink-0 gap-1">
              <WorkTypeBadge workType={project.workType} />
            </div>
          </div>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {project.description}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3" />
            {project.startDate}
          </span>
          <span className="flex items-center gap-1">
            <DollarSign className="size-3" />
            S${(project.budget / 1000).toFixed(0)}k
          </span>
          <StatusBadge label={project.status} variant={statusVariant[project.status]} />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{project.progress}%</span>
          </div>
          <Progress value={project.progress} className="h-1.5" />
        </div>

        {workers.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {workers.slice(0, 4).map((w) => (
                <Avatar key={w.id} className="size-7 ring-2 ring-background">
                  <AvatarFallback className="text-[10px]">{w.avatarInitials}</AvatarFallback>
                </Avatar>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {workers.length} worker{workers.length > 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>
    </Link>
  )
}
