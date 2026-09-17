"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Approval } from "@/types/tasks"

const statusVariant: Record<string, "success" | "warning" | "danger" | "info"> = {
  pending: "info",
  approved: "success",
  rejected: "danger",
}

interface ApprovalListProps {
  approvals: Approval[]
}

export function ApprovalList({ approvals }: ApprovalListProps) {
  return (
    <DataTable
      columns={[
        { key: "title", label: "Title" },
        { key: "requestedBy", label: "Requested By" },
        { key: "approvedBy", label: "Approved By", render: (a: Approval) => a.approvedBy || "—" },
        { key: "requestDate", label: "Requested" },
        { key: "responseDate", label: "Responded", render: (a: Approval) => a.responseDate || "—" },
        { key: "status", label: "Status", render: (a: Approval) => (
          <StatusBadge label={a.status} variant={statusVariant[a.status]} />
        )},
      ]}
      data={approvals}
      keyExtractor={(a) => a.id}
    />
  )
}
