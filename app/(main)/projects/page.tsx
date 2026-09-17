import { projectsData } from "@/constants/projects"
import { ProjectCreateDialog } from "@/features/projects/project-create-dialog"
import { ProjectList } from "@/features/projects/project-list"
import { PageHeader } from "@/features/shared/page-header"

export default function ProjectsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-start justify-between">
        {" "}
        <PageHeader
          title="Projects"
          description="Manage projects across all work types"
        />
        <ProjectCreateDialog />
      </div>
      <ProjectList projects={projectsData} />
    </div>
  )
}
