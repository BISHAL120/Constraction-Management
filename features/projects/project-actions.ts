"use client"

import { useRouter } from "next/navigation"
import { toast } from "@/components/base/toast/toast"
import { useProjectTasks, useProjects } from "@/lib/store"
import { ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"
import { ProjectTaskStatus } from "@/types/projects"
import { PROJECT_TRANSITIONS } from "@/features/core-kit/status"

/** Shared project mutations: duplicate as template and the guarded status workflow. */
export function useProjectActions() {
  const router = useRouter()

  const duplicate = (p: Project) => {
    const copy = useProjects.getState().add({
      ...p,
      name: `${p.name} (copy)`,
      status: ProjectStatus.NotStarted,
      progress: 0,
      spent: 0,
      milestones: p.milestones.map((m) => ({ ...m, status: "pending" as const })),
      activityLogs: [],
      workerIds: [...p.workerIds],
    })
    const tasks = useProjectTasks.getState()
    tasks.items
      .filter((t) => t.projectId === p.id && t.status !== ProjectTaskStatus.Cancelled)
      .forEach((t) =>
        tasks.add({
          projectId: copy.id,
          title: t.title,
          description: t.description,
          status: ProjectTaskStatus.Issued,
          priority: t.priority,
          assignedTo: t.assignedTo,
          assignedToId: t.assignedToId,
          createdDate: new Date().toISOString().slice(0, 10),
          dueDate: t.dueDate,
        }),
      )
    toast(`Duplicated as ${copy.name}`, {
      status: "success",
      actions: [{ label: "Open", onClick: () => router.push(`/projects/${copy.id}`) }],
    })
    return copy
  }

  /** Returns false (and explains why) when the transition is blocked. */
  const changeStatus = (p: Project, next: ProjectStatus) => {
    if (!PROJECT_TRANSITIONS[p.status].includes(next)) {
      toast(`Cannot move from ${p.status} to ${next}`, { status: "error" })
      return false
    }
    if (next === ProjectStatus.Completed) {
      const open = useProjectTasks
        .getState()
        .items.filter(
          (t) => t.projectId === p.id && (t.status === ProjectTaskStatus.Issued || t.status === ProjectTaskStatus.InProgress),
        ).length
      if (open > 0) {
        toast(`${open} open task${open === 1 ? "" : "s"} must be completed or cancelled first`, { status: "error" })
        return false
      }
    }
    useProjects.getState().update(p.id, {
      status: next,
      progress: next === ProjectStatus.Completed ? 100 : next === ProjectStatus.NotStarted ? 0 : p.progress,
    })
    toast(`${p.name} is now ${next}`, { status: "success" })
    return true
  }

  return { duplicate, changeStatus }
}
