"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { ProjectForm, type ProjectFormData } from "@/features/projects/project-form"
import { projectsData } from "@/constants/projects"
import { HardHat } from "lucide-react"
import type { Project } from "@/types/projects"
import { ProjectStatus } from "@/types"

export default function EditProjectPage() {
  const params = useParams()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const projectIndex = projectsData.findIndex((p) => p.id === params.projectId)
  const project = projectIndex >= 0 ? projectsData[projectIndex] : null

  if (!project) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Project Not Found" description="The requested project could not be found." />
        <EmptyState icon={HardHat} title="Project not found" description="No project matches the given ID." />
      </div>
    )
  }

  const handleSubmit = (data: ProjectFormData) => {
    setIsSubmitting(true)
    if (projectIndex >= 0) {
      projectsData[projectIndex] = {
        ...project,
        name: data.name,
        workType: data.workType,
        status: data.status,
        siteName: data.siteName,
        location: data.location,
        budget: data.budget,
        spent: data.spent,
        description: data.description,
        startDate: data.startDate,
        expectedEndDate: data.expectedEndDate,
        clientExpectations: data.clientExpectations,
        progress:
          data.status === ProjectStatus.Completed ? 100
          : data.status === ProjectStatus.NotStarted ? 0
          : project.progress,
      }
    }
    router.push(`/projects/${project.id}`)
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Edit Project" description="Update the project details below." />
      <div className="rounded-xl border p-6">
        <ProjectForm initialData={project} onSubmit={handleSubmit} submitLabel="Save Changes" isSubmitting={isSubmitting} />
      </div>
    </div>
  )
}
