"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import { PaymentStatus } from "@/types"
import type { BillingRecord } from "@/types/budget"

const statusVariant: Record<PaymentStatus, "success" | "warning" | "danger" | "info" | "neutral"> = {
  [PaymentStatus.Paid]: "success",
  [PaymentStatus.Partial]: "warning",
  [PaymentStatus.Pending]: "info",
  [PaymentStatus.Overdue]: "danger",
  [PaymentStatus.Cancelled]: "neutral",
}

interface BillingTableProps {
  records: BillingRecord[]
}

export function BillingTable({ records }: BillingTableProps) {
  return (
    <DataTable
      columns={[
        { key: "id", label: "Invoice #" },
        { key: "clientName", label: "Client" },
        { key: "siteName", label: "Site" },
        { key: "amount", label: "Amount", render: (r: BillingRecord) => `S$${r.amount.toLocaleString()}` },
        { key: "issuedDate", label: "Issued" },
        { key: "dueDate", label: "Due" },
        { key: "status", label: "Status", render: (r: BillingRecord) => (
          <StatusBadge label={r.status} variant={statusVariant[r.status]} />
        )},
      ]}
      data={records}
      keyExtractor={(r) => r.id}
    />
  )
}
