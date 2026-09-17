"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { ProjectForm, type ProjectFormData } from "@/features/projects/project-form"
import { WorkType, ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"
import { projectsData } from "@/constants/projects"

export default function CreateProjectPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = (data: ProjectFormData) => {
    setIsSubmitting(true)
    const newId = `PRJ-${String(Date.now()).slice(-3)}`
    const newProject: Project = {
      id: newId,
      name: data.name,
      workType: data.workType,
      status: data.status,
      progress: data.status === ProjectStatus.Completed ? 100 : 0,
      siteId: "SITE-NEW",
      siteName: data.siteName,
      clientId: "",
      teamId: "",
      teamName: "",
      budget: data.budget,
      spent: data.spent,
      startDate: data.startDate,
      expectedEndDate: data.expectedEndDate,
      description: data.description,
      location: data.location,
      lat: 1.3521,
      lng: 103.8198,
      clientExpectations: data.clientExpectations,
      workerIds: [],
      milestones: [],
      activityLogs: [],
    }
    // Append to the shared array (in-memory only for this session)
    projectsData.push(newProject)
    router.push(`/projects/${newId}`)
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader
        title="Create New Project"
        description="Fill in the details below to create a new construction project."
      />
      <div className="rounded-xl border p-6">
        <ProjectForm onSubmit={handleSubmit} submitLabel="Create Project" isSubmitting={isSubmitting} />
      </div>
    </div>
  )
}
