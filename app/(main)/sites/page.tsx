"use client"

import { PageHeader } from "@/features/shared/page-header"
import { SiteStats } from "@/features/sites/site-stats"
import { SiteList } from "@/features/sites/site-list"
import { sitesData } from "@/constants/sites"

export default function SitesPage() {
  const stats = {
    totalSites: sitesData.length,
    activeProjects: sitesData.reduce((sum, s) => sum + s.projectCount, 0),
    totalWorkers: sitesData.reduce((sum, s) => sum + s.workerCount, 0),
    totalBudget: sitesData.reduce((sum, s) => sum + s.budget, 0),
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Sites" description="Manage all construction locations and sites" />
      <SiteStats {...stats} />
      <SiteList sites={sitesData} />
    </div>
  )
}
