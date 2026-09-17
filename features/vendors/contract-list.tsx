"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import type { VendorContract } from "@/types/vendors"

const statusVariant: Record<string, "success" | "warning" | "danger" | "info"> = {
  active: "success",
  completed: "info",
  terminated: "danger",
}

interface ContractListProps {
  contracts: VendorContract[]
}

export function ContractList({ contracts }: ContractListProps) {
  return (
    <DataTable
      columns={[
        { key: "vendorName", label: "Vendor" },
        { key: "siteName", label: "Site" },
        { key: "projectName", label: "Project" },
        { key: "value", label: "Value", render: (c: VendorContract) => `S$${c.value.toLocaleString()}` },
        { key: "startDate", label: "Start" },
        { key: "endDate", label: "End" },
        { key: "status", label: "Status", render: (c: VendorContract) => (
          <StatusBadge label={c.status} variant={statusVariant[c.status]} />
        )},
      ]}
      data={contracts}
      keyExtractor={(c) => c.id}
    />
  )
}
