"use client"

import { useParams } from "next/navigation"
import { RiFolderLine } from "@remixicon/react"
import { useProjects } from "@/lib/store"
import { ProjectForm } from "@/features/projects/project-form"
import { DetailSkeleton, Empty, Page, PageTop, useMounted } from "@/features/core-kit/ui"

export default function EditProjectPage() {
  const params = useParams<{ projectId: string }>()
  const mounted = useMounted()
  const project = useProjects((s) => s.items.find((p) => p.id === params.projectId))
  if (!mounted) return <Page><DetailSkeleton /></Page>
  if (!project) {
    return (
      <Page>
        <PageTop title="Project not found" crumbs={[{ label: "Projects", href: "/projects" }, { label: "Not found" }]} />
        <Empty icon={RiFolderLine} title="Project not found" description="No project matches this link." />
      </Page>
    )
  }
  return (
    <Page>
      <PageTop
        title="Edit project"
        description={project.name}
        crumbs={[{ label: "Projects", href: "/projects" }, { label: project.name, href: `/projects/${project.id}` }, { label: "Edit" }]}
      />
      <ProjectForm project={project} />
    </Page>
  )
}
