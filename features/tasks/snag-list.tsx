"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Snag } from "@/types/tasks"

const severityVariant: Record<string, "success" | "warning" | "danger" | "info"> = {
  minor: "info",
  major: "warning",
  critical: "danger",
}

const statusVariant: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  open: "danger",
  "in-progress": "warning",
  resolved: "info",
  closed: "neutral",
}

interface SnagListProps {
  snags: Snag[]
}

export function SnagList({ snags }: SnagListProps) {
  return (
    <DataTable
      columns={[
        { key: "title", label: "Issue" },
        { key: "siteName", label: "Site" },
        { key: "severity", label: "Severity", render: (s: Snag) => (
          <StatusBadge label={s.severity} variant={severityVariant[s.severity]} />
        )},
        { key: "reportedBy", label: "Reported By" },
        { key: "assignedTo", label: "Assigned To" },
        { key: "reportedDate", label: "Date" },
        { key: "resolvedDate", label: "Resolved", render: (s: Snag) => s.resolvedDate || "—" },
        { key: "status", label: "Status", render: (s: Snag) => (
          <StatusBadge label={s.status} variant={statusVariant[s.status]} />
        )},
      ]}
      data={snags}
      keyExtractor={(s) => s.id}
    />
  )
}
