"use client"

import { clientsData } from "@/constants/clients"
import { projectTasksData } from "@/constants/project-tasks"
import { projectsData } from "@/constants/projects"
import { workersData } from "@/constants/workers"
import { ProjectDetail } from "@/features/projects/project-detail"
import { EmptyState } from "@/features/shared/empty-state"
import { PageHeader } from "@/features/shared/page-header"
import { ProjectStatus } from "@/types"
import type { Project, ProjectTask } from "@/types/projects"
import { ProjectTaskStatus } from "@/types/projects"
import { HardHat } from "lucide-react"
import { useParams } from "next/navigation"
import { useMemo, useState } from "react"

export default function ProjectDetailPage() {
  const params = useParams()
  const [projects, setProjects] = useState<Project[]>([...projectsData])
  const [tasks, setTasks] = useState<ProjectTask[]>([...projectTasksData])

  const project = projects.find((p) => p.id === params.projectId)

  const projectWorkers = useMemo(
    () => workersData.filter((w) => project?.workerIds.includes(w.id)),
    [project],
  )
  const client = project?.clientId ? clientsData.find((c) => c.id === project.clientId) ?? null : null

  // Workers not assigned to this project (for add worker dropdown)
  const availableWorkers = useMemo(
    () => workersData.filter((w) => !project?.workerIds.includes(w.id)),
    [project],
  )

  const projectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === project?.id),
    [tasks, project],
  )

  if (!project) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Project Not Found" description="The requested project could not be found." />
        <EmptyState icon={HardHat} title="Project not found" description="No project matches the given ID." />
      </div>
    )
  }

  const handleStatusChange = (projectId: string, newStatus: ProjectStatus) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              status: newStatus,
              progress: newStatus === ProjectStatus.Completed ? 100 : newStatus === ProjectStatus.NotStarted ? 0 : p.progress,
            }
          : p,
      ),
    )
  }

  const handleAddWorker = (projectId: string, workerId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId && !p.workerIds.includes(workerId)
          ? { ...p, workerIds: [...p.workerIds, workerId] }
          : p,
      ),
    )
  }

  const handleRemoveWorker = (projectId: string, workerId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, workerIds: p.workerIds.filter((id) => id !== workerId) }
          : p,
      ),
    )
  }

  // Calculate progress based on completed tasks
  const taskProgress = projectTasks.length > 0
    ? Math.round((projectTasks.filter((t) => t.status === ProjectTaskStatus.Completed).length / projectTasks.length) * 100)
    : project.progress

  const projectWithTaskProgress = {
    ...project,
    progress: taskProgress,
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <ProjectDetail
        project={projectWithTaskProgress}
        workers={projectWorkers}
        client={client}
        tasks={tasks}
        allWorkers={availableWorkers}
        onStatusChange={handleStatusChange}
        onAddWorker={handleAddWorker}
        onRemoveWorker={handleRemoveWorker}
      />
    </div>
  )
}
