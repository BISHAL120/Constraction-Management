"use client"

import { toast } from "@/components/base/toast/toast"
import { useProjectTasks } from "@/lib/store"
import { useTaskMeta } from "@/lib/store/core"
import type { Subtask, TaskMeta } from "@/types/core-ext"
import { ProjectTaskStatus, type ProjectTask } from "@/types/projects"
import { todayISO } from "@/features/core-kit/format"

const EMPTY = (id: string): TaskMeta => ({ id, subtasks: [], dependsOn: [] })

export function useTaskMetaOf(taskId: string) {
  const meta = useTaskMeta((s) => s.items.find((m) => m.id === taskId)) ?? EMPTY(taskId)
  const patch = (p: Partial<Omit<TaskMeta, "id">>) => {
    const st = useTaskMeta.getState()
    if (st.items.some((m) => m.id === taskId)) st.update(taskId, p)
    else st.add({ ...EMPTY(taskId), ...p, id: taskId })
  }
  return { meta, patch }
}

export function subtaskProgress(subtasks: Subtask[]) {
  const done = subtasks.filter((s) => s.done).length
  return { done, total: subtasks.length }
}

/** Moves a task to a column. Warns (but allows) when a dependency is unfinished. */
export function moveTask(task: ProjectTask, next: ProjectTaskStatus) {
  if (task.status === next) return
  if (next === ProjectTaskStatus.InProgress || next === ProjectTaskStatus.Completed) {
    const st = useProjectTasks.getState()
    const deps = useTaskMeta.getState().items.find((m) => m.id === task.id)?.dependsOn ?? []
    const blocking = deps
      .map((id) => st.items.find((t) => t.id === id))
      .filter((t): t is ProjectTask => !!t && t.status !== ProjectTaskStatus.Completed)
    if (blocking.length > 0) {
      toast(`Heads up: depends on unfinished "${blocking[0].title}"`, { status: "information" })
    }
  }
  useProjectTasks.getState().update(task.id, {
    status: next,
    completedDate: next === ProjectTaskStatus.Completed ? todayISO() : undefined,
  })
  toast(`Task moved to ${next}`, { status: "success" })
}
