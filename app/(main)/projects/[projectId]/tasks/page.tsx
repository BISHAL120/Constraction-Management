"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { ProjectKanban } from "@/features/projects/project-kanban"
import { projectsData } from "@/constants/projects"
import { projectTasksData } from "@/constants/project-tasks"
import { workersData } from "@/constants/workers"
import { ArrowLeft, HardHat } from "lucide-react"
import { ProjectTaskStatus, type TaskEditEntry } from "@/types/projects"
import type { ProjectTask } from "@/types/projects"

export default function ProjectTasksPage() {
  const params = useParams()
  const project = projectsData.find((p) => p.id === params.projectId)
  const [tasks, setTasks] = useState<ProjectTask[]>([...projectTasksData])

  const projectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === project?.id),
    [tasks, project],
  )

  // Workers assigned to this project (for add task dialog)
  const projectWorkers = useMemo(
    () => workersData.filter((w) => project?.workerIds.includes(w.id)),
    [project],
  )

  if (!project) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Project Not Found" description="The requested project could not be found." />
        <EmptyState icon={HardHat} title="Project not found" description="No project matches the given ID." />
      </div>
    )
  }

  const handleTaskStatusChange = (taskId: string, newStatus: ProjectTaskStatus, insertAtIndex?: number) => {
    setTasks((prev) => {
      const taskIndex = prev.findIndex((t) => t.id === taskId)
      if (taskIndex === -1) return prev
      const task = prev[taskIndex]

      // Build new array without the dragged task
      const without = prev.filter((t) => t.id !== taskId)

      // Build the updated task
      const updated: ProjectTask = {
        ...task,
        status: newStatus,
        completedDate:
          newStatus === ProjectTaskStatus.Completed
            ? new Date().toISOString().split("T")[0]
            : newStatus === ProjectTaskStatus.Issued
              ? undefined
              : task.completedDate,
      }

      // Find insertion position in the full array
      if (insertAtIndex !== undefined) {
        const tasksInTargetStatus = without.filter((t) => t.status === newStatus)
        const safeIndex = Math.min(insertAtIndex, tasksInTargetStatus.length)

        // Walk the array until we find the safeIndex-th task with matching status
        let count = 0
        let insertPos = without.length
        for (let i = 0; i < without.length; i++) {
          if (without[i].status === newStatus) {
            if (count === safeIndex) {
              insertPos = i
              break
            }
            count++
          }
        }
        // If we never found the spot (e.g. all status-matched tasks are before count),
        // insert after the last matching task
        if (count === tasksInTargetStatus.length && tasksInTargetStatus.length > 0) {
          for (let i = without.length - 1; i >= 0; i--) {
            if (without[i].status === newStatus) {
              insertPos = i + 1
              break
            }
          }
        }

        without.splice(insertPos, 0, updated)
      } else {
        // No index specified — append to end of target status
        without.push(updated)
      }

      return without
    })
  }

  const handleAddTask = (task: ProjectTask) => {
    setTasks((prev) => [task, ...prev])
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href={`/projects/${project.id}`} className="flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="size-4" />
          Back to Project
        </Link>
      </div>
      <PageHeader
        title={`${project.name} — Tasks`}
        description="Manage project tasks with drag and drop"
      />
      <div className="rounded-xl border p-4">
        <ProjectKanban
          tasks={projectTasks}
          projectId={project.id}
          workers={projectWorkers}
          onTaskStatusChange={handleTaskStatusChange}
          onAddTask={handleAddTask}
        />
      </div>
    </div>
  )
}
