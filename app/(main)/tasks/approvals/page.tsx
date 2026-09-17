"use client"

import { PageHeader } from "@/features/shared/page-header"
import { ApprovalList } from "@/features/tasks/approval-list"
import { approvalsData } from "@/constants/tasks"

export default function ApprovalsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Approvals" description="Task completion approvals and review workflow" />
      <ApprovalList approvals={approvalsData} />
    </div>
  )
}
