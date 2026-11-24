"use client"

import { differenceInCalendarDays } from "date-fns"
import { RiCheckLine, RiTaskLine } from "@remixicon/react"
import { IconButton } from "@/components/base/buttons/icon-button"
import { toast } from "@/components/base/toast/toast"
import { EmptyState } from "@/features/shared/empty-state"
import { StatusBadge } from "@/features/shared/status-badge"
import { useProjectTasks, useTasks } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { TaskStatus } from "@/types"
import { ProjectTaskStatus } from "@/types/projects"
import { DashCard } from "./dash-card"
import type { UpcomingEntry } from "./use-dashboard-data"

const variant = (p: string) =>
  p === "Urgent" ? "danger" : p === "High" ? "warning" : p === "Medium" ? "info" : "neutral"

function dueLabel(due: Date, asOf: Date) {
  const n = differenceInCalendarDays(due, asOf)
  if (n === 0) return "Due today"
  if (n === 1) return "Due tomorrow"
  if (n < 0) return `${-n} day${n === -1 ? "" : "s"} overdue`
  return `Due in ${n} days`
}

export function UpcomingTasks({ tasks, asOf }: { tasks: UpcomingEntry[]; asOf: Date }) {
  const allow = useCan()
  const updateTask = useTasks((s) => s.update)
  const updateProjectTask = useProjectTasks((s) => s.update)
  const canEdit = allow("tasks", "edit")
  const stamp = asOf.toISOString().slice(0, 10)

  const complete = (t: UpcomingEntry) => {
    if (t.source === "task") updateTask(t.id, { status: TaskStatus.Done, completedDate: stamp })
    else updateProjectTask(t.id, { status: ProjectTaskStatus.Completed, completedDate: stamp })
    toast("Task completed", { status: "success", description: t.title })
  }

  return (
    <DashCard title="Upcoming tasks" description="Next open tasks by due date">
      {tasks.length === 0 ? (
        <EmptyState icon={RiTaskLine} title="Nothing due" description="All tasks are complete." />
      ) : (
        <ul className="flex flex-col gap-2">
          {tasks.map((t) => {
            const overdue = differenceInCalendarDays(t.due, asOf) < 0
            return (
              <li key={`${t.source}-${t.id}`} className="flex items-center gap-3 rounded-2xl border border-border-button-default p-3">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="truncate text-body-medium text-text-primary">{t.title}</p>
                  <p className="truncate text-caption-1-medium text-text-tertiary">
                    {t.context} -{" "}
                    <span className={overdue ? "text-text-error-primary" : undefined}>{dueLabel(t.due, asOf)}</span>
                  </p>
                </div>
                <StatusBadge label={t.priority} variant={variant(t.priority)} className="hidden sm:inline-flex" />
                {canEdit && (
                  <IconButton size="small" icon={RiCheckLine} aria-label={`Mark "${t.title}" complete`} onClick={() => complete(t)} />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </DashCard>
  )
}
