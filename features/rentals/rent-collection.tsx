"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import { PaymentStatus } from "@/types"
import type { RentPayment } from "@/types/rentals"

const statusVariant: Record<PaymentStatus, "success" | "warning" | "danger" | "info" | "neutral"> = {
  [PaymentStatus.Paid]: "success",
  [PaymentStatus.Partial]: "warning",
  [PaymentStatus.Pending]: "info",
  [PaymentStatus.Overdue]: "danger",
  [PaymentStatus.Cancelled]: "neutral",
}

interface RentCollectionProps {
  payments: RentPayment[]
}

export function RentCollection({ payments }: RentCollectionProps) {
  return (
    <DataTable
      columns={[
        { key: "tenantName", label: "Tenant" },
        { key: "unitName", label: "Unit" },
        { key: "month", label: "Month" },
        { key: "amount", label: "Amount", render: (p: RentPayment) => `S$${p.amount.toLocaleString()}` },
        { key: "dueDate", label: "Due Date" },
        { key: "paidDate", label: "Paid Date", render: (p: RentPayment) => p.paidDate || "—" },
        { key: "status", label: "Status", render: (p: RentPayment) => (
          <StatusBadge label={p.status} variant={statusVariant[p.status]} />
        )},
      ]}
      data={payments}
      keyExtractor={(p) => p.id}
    />
  )
}
