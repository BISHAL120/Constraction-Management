"use client"

import { useParams } from "next/navigation"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ArrowLeft, ClipboardList } from "lucide-react"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { ActivityLogList } from "@/features/projects/activity-log-list"
import { projectsData } from "@/constants/projects"

export default function ActivityLogPage() {
  const params = useParams()
  const project = projectsData.find((p) => p.id === params.projectId)

  if (!project) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Activity Logs" description="The requested project could not be found." />
        <EmptyState icon={ClipboardList} title="Project not found" description="No project matches the given ID." />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Back Button */}
      <div>
        <Link
          href={`/projects/${project.id}`}
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-2 gap-1 text-muted-foreground hover:text-foreground")}
        >
          <ArrowLeft className="size-4" />
          Back to {project.name}
        </Link>
      </div>

      <PageHeader
        title="Activity Logs"
        description={`All activity logs for ${project.name}`}
      />

      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {project.activityLogs.length} log{project.activityLogs.length !== 1 ? "s" : ""} recorded
        </p>
        <ActivityLogList logs={project.activityLogs} />
      </div>
    </div>
  )
}
