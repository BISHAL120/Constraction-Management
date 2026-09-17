"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import { PaymentStatus } from "@/types"
import type { InstallmentPlan } from "@/types/sales"

const statusVariant: Record<PaymentStatus, "success" | "warning" | "danger" | "info" | "neutral"> = {
  [PaymentStatus.Paid]: "success",
  [PaymentStatus.Partial]: "warning",
  [PaymentStatus.Pending]: "info",
  [PaymentStatus.Overdue]: "danger",
  [PaymentStatus.Cancelled]: "neutral",
}

interface InstallmentPlanProps {
  installments: InstallmentPlan[]
}

export function InstallmentPlan({ installments }: InstallmentPlanProps) {
  return (
    <DataTable
      columns={[
        { key: "installmentNo", label: "Installment #", render: (i: InstallmentPlan) => `#${i.installmentNo}` },
        { key: "dueDate", label: "Due Date" },
        { key: "amount", label: "Amount", render: (i: InstallmentPlan) => `S$${i.amount.toLocaleString()}` },
        { key: "paidDate", label: "Paid Date", render: (i: InstallmentPlan) => i.paidDate || "—" },
        { key: "status", label: "Status", render: (i: InstallmentPlan) => (
          <StatusBadge label={i.status} variant={statusVariant[i.status]} />
        )},
      ]}
      data={installments}
      keyExtractor={(i) => i.id}
    />
  )
}
