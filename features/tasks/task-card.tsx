"use client"

import { CalendarDays, User } from "lucide-react"
import { StatusBadge } from "@/features/shared/status-badge"
import { Priority } from "@/types"
import type { Task } from "@/types/tasks"

const priorityVariant: Record<Priority, "success" | "warning" | "danger" | "info" | "neutral"> = {
  [Priority.Low]: "neutral",
  [Priority.Medium]: "info",
  [Priority.High]: "warning",
  [Priority.Urgent]: "danger",
}

interface TaskCardProps {
  task: Task
}

export function TaskCard({ task }: TaskCardProps) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug">{task.title}</p>
        <StatusBadge label={task.priority} variant={priorityVariant[task.priority]} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{task.description}</p>
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <User className="size-3" />
          <span>{task.assignedTo}</span>
        </div>
        <div className="flex items-center gap-1">
          <CalendarDays className="size-3" />
          <span>{task.dueDate}</span>
        </div>
      </div>
    </div>
  )
}
