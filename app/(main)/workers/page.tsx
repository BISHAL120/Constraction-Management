"use client"

import { PageHeader } from "@/features/shared/page-header"
import { WorkerList } from "@/features/workers/worker-list"
import { workersData } from "@/constants/workers"

export default function WorkersPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Workers" description="Manage workers, attendance, and payroll" />
      <WorkerList workers={workersData} />
    </div>
  )
}
