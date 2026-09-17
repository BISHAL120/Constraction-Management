"use client"

import { CalendarDays } from "lucide-react"
import { StatusBadge } from "@/features/shared/status-badge"
import type { UpcomingTask } from "@/types/dashboard"

function getPriorityVariant(priority: UpcomingTask["priority"]) {
  switch (priority) {
    case "urgent": return "danger"
    case "high": return "warning"
    case "medium": return "info"
    case "low": return "neutral"
  }
}

function formatDate(date: Date): string {
  const today = new Date()
  const diff = date.getTime() - today.getTime()
  const days = Math.round(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return "Today"
  if (days === 1) return "Tomorrow"
  if (days < 0) return `${Math.abs(days)} days overdue`
  return `In ${days} days`
}

interface UpcomingTasksProps {
  tasks: UpcomingTask[]
}

export function UpcomingTasks({ tasks }: UpcomingTasksProps) {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="mb-4 text-sm font-medium">Upcoming Tasks</h3>
      <div className="space-y-2">
        {tasks.map((task) => (
          <div key={task.id} className="flex items-center justify-between rounded-lg border p-3">
            <div className="space-y-1">
              <p className="text-sm font-medium leading-snug">{task.title}</p>
              <p className="text-xs text-muted-foreground">{task.project}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge label={task.priority} variant={getPriorityVariant(task.priority)} />
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarDays className="size-3" />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
