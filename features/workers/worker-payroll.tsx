"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import { PaymentStatus } from "@/types"
import type { PayrollRecord } from "@/types/workers"

const statusVariant: Record<PaymentStatus, "success" | "warning" | "danger" | "info" | "neutral"> = {
  [PaymentStatus.Paid]: "success",
  [PaymentStatus.Partial]: "warning",
  [PaymentStatus.Pending]: "info",
  [PaymentStatus.Overdue]: "danger",
  [PaymentStatus.Cancelled]: "neutral",
}

interface WorkerPayrollProps {
  payroll: PayrollRecord[]
}

export function WorkerPayroll({ payroll }: WorkerPayrollProps) {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="mb-4 text-sm font-medium">Payroll Records</h3>
      <DataTable
        columns={[
          { key: "workerName", label: "Worker" },
          { key: "month", label: "Month" },
          { key: "workDays", label: "Days Worked" },
          { key: "dailyWage", label: "Daily Wage", render: (r: PayrollRecord) => `S$${r.dailyWage}` },
          { key: "totalPay", label: "Total Pay", render: (r: PayrollRecord) => `S$${r.totalPay.toLocaleString()}` },
          { key: "status", label: "Status", render: (r: PayrollRecord) => (
            <StatusBadge label={r.status} variant={statusVariant[r.status]} />
          )},
        ]}
        data={payroll}
        keyExtractor={(r) => r.id}
      />
    </div>
  )
}
