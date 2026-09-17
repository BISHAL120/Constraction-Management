"use client"

import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { WorkerDetail } from "@/features/workers/worker-detail"
import { WorkerPayroll } from "@/features/workers/worker-payroll"
import { workersData, payrollData } from "@/constants/workers"
import { Users } from "lucide-react"

export default function WorkerDetailPage() {
  const params = useParams()
  const worker = workersData.find((w) => w.id === params.workerId)
  const payroll = payrollData.filter((p) => p.workerId === params.workerId)

  if (!worker) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Worker Not Found" description="The requested worker could not be found." />
        <EmptyState icon={Users} title="Worker not found" />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <WorkerDetail worker={worker} />
      <WorkerPayroll payroll={payroll} />
    </div>
  )
}
