"use client"

import { cn } from "@/lib/utils"
import { StatusBadge } from "@/features/shared/status-badge"
import { CalendarDays, User, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Priority } from "@/types"
import { ProjectTaskStatus } from "@/types/projects"
import type { ProjectTask } from "@/types/projects"

const statusBorder: Record<ProjectTaskStatus, string> = {
  [ProjectTaskStatus.Issued]: "border-l-muted-foreground/30",
  [ProjectTaskStatus.InProgress]: "border-l-amber-500",
  [ProjectTaskStatus.Completed]: "border-l-emerald-500",
  [ProjectTaskStatus.Cancelled]: "border-l-red-500",
}

const statusPill: Record<ProjectTaskStatus, { label: string; className: string }> = {
  [ProjectTaskStatus.Issued]: { label: "Issued", className: "bg-muted text-muted-foreground" },
  [ProjectTaskStatus.InProgress]: { label: "In Progress", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  [ProjectTaskStatus.Completed]: { label: "Completed", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  [ProjectTaskStatus.Cancelled]: { label: "Cancelled", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
}

const priorityVariant: Record<Priority, "default" | "success" | "warning" | "danger" | "info" | "neutral"> = {
  [Priority.Low]: "neutral",
  [Priority.Medium]: "info",
  [Priority.High]: "warning",
  [Priority.Urgent]: "danger",
}

interface ProjectTaskCardProps {
  task: ProjectTask
  onDragStart?: (e: React.DragEvent, taskId: string) => void
  onEdit?: (task: ProjectTask) => void
  compact?: boolean
}

export function ProjectTaskCard({ task, onDragStart, onEdit, compact }: ProjectTaskCardProps) {
  const pill = statusPill[task.status]

  return (
    <div
      draggable={!!onDragStart}
      onDragStart={onDragStart ? (e) => onDragStart(e, task.id) : undefined}
      className={cn(
        "group rounded-xl border border-l-4 bg-card p-3 transition-shadow hover:shadow-sm",
        statusBorder[task.status],
        onDragStart && "cursor-grab active:cursor-grabbing",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className={cn("font-medium leading-tight", compact ? "text-xs" : "text-sm")}>{task.title}</h4>
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Status pill */}
          <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium", pill.className)}>
            {pill.label}
          </span>
          <StatusBadge label={task.priority} variant={priorityVariant[task.priority]} />
          {onEdit && !compact && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={(e) => { e.stopPropagation(); onEdit(task) }}
              className="opacity-0 transition-opacity group-hover:opacity-100"
            >
              <Pencil className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {!compact && task.description && (
        <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
      )}

      <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
        {task.assignedTo && (
          <span className="flex items-center gap-1">
            <User className="size-3" />
            {task.assignedTo}
          </span>
        )}
        <span className="flex items-center gap-1">
          <CalendarDays className="size-3" />
          {task.dueDate}
        </span>
      </div>
    </div>
  )
}
