"use client"

import { useParams } from "next/navigation"
import { ProjectDetail } from "@/features/projects/project-detail"

export default function ProjectActivityPage() {
  const params = useParams<{ projectId: string }>()
  return <ProjectDetail projectId={params.projectId} initialTab="activity" />
}
