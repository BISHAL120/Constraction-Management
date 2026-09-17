"use client"

import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { SiteDetail } from "@/features/sites/site-detail"
import { sitesData } from "@/constants/sites"
import { projectsData } from "@/constants/projects"
import { workersData } from "@/constants/workers"
import { MapPin } from "lucide-react"

export default function SiteDetailPage() {
  const params = useParams()
  const site = sitesData.find((s) => s.id === params.siteId)

  if (!site) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Site Not Found" description="The requested site could not be found." />
        <EmptyState icon={MapPin} title="Site not found" description="No site matches the given ID." />
      </div>
    )
  }

  const siteProjects = projectsData.filter((p) =>
    site.projectIds.includes(p.id)
  )

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <SiteDetail site={site} projects={siteProjects} allWorkers={workersData} />
    </div>
  )
}
