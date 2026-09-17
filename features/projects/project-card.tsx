"use client"

import Link from "next/link"
import {
  CalendarDays,
  Building2,
  DollarSign,
  MoreHorizontal,
  Eye,
  Pencil,
  Settings2,
} from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { WorkTypeBadge } from "./work-type-badge"
import { StatusBadge } from "@/features/shared/status-badge"
import { ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"

const statusVariant: Record<
  ProjectStatus,
  "success" | "warning" | "danger" | "info" | "neutral"
> = {
  [ProjectStatus.NotStarted]: "neutral",
  [ProjectStatus.InProgress]: "warning",
  [ProjectStatus.OnHold]: "danger",
  [ProjectStatus.Completed]: "success",
  [ProjectStatus.Cancelled]: "danger",
}

interface ProjectCardProps {
  project: Project
  onAction?: (action: "view" | "edit" | "quickEdit", project: Project) => void
}

export function ProjectCard({ project, onAction }: ProjectCardProps) {
  return (
    <div className="group relative rounded-xl border p-4 transition-colors hover:bg-accent/50">
      <Link
        href={`/projects/${project.id}`}
        // className="absolute inset-0 z-0"
        aria-label={`View ${project.name}`}
      >
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <h3 className="font-medium">{project.name}</h3>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Building2 className="size-3" />
                <span>{project.siteName}</span>
              </div>
            </div>
          </div>
          <div className="mt-1.5 flex items-start gap-1">
            <WorkTypeBadge workType={project.workType} />
            <StatusBadge
              label={project.status}
              variant={statusVariant[project.status]}
            />
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{project.progress}%</span>
            </div>
            <Progress value={project.progress} className="h-2" />
          </div>

          <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <DollarSign className="size-3" />
              <span>S$${(project.budget / 1000).toFixed(0)}k</span>
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="size-3" />
              <span>{project.startDate}</span>
            </div>
          </div>
        </div>
      </Link>
      <div className="absolute top-3 right-3 z-10 rounded-md border border-foreground/20">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon-sm" className="shrink-0" />
            }
          >
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="z-20">
            <DropdownMenuItem
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation()
                onAction?.("view", project)
              }}
            >
              <Eye className="size-4" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation()
                onAction?.("edit", project)
              }}
            >
              <Pencil className="size-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation()
                onAction?.("quickEdit", project)
              }}
            >
              <Settings2 className="size-4" />
              Quick Edit
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
