import { ProjectForm } from "@/features/projects/project-form"
import { Page, PageTop } from "@/features/core-kit/ui"

export default function CreateProjectPage() {
  return (
    <Page>
      <PageTop
        title="New project"
        description="Create a project, then add tasks, milestones and workers."
        crumbs={[{ label: "Projects", href: "/projects" }, { label: "New" }]}
      />
      <ProjectForm />
    </Page>
  )
}
