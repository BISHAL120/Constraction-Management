"use client"

import { PageHeader } from "@/features/shared/page-header"
import { SnagList } from "@/features/tasks/snag-list"
import { snagsData } from "@/constants/tasks"

export default function SnagsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Snags & Issues" description="Defect tracking, issue reporting, and resolution management" />
      <SnagList snags={snagsData} />
    </div>
  )
}
