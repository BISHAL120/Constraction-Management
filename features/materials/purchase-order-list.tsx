"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import type { PurchaseOrder } from "@/types/materials"

const statusVariant: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  pending: "info",
  approved: "warning",
  delivered: "success",
  cancelled: "danger",
}

interface PurchaseOrderListProps {
  orders: PurchaseOrder[]
}

export function PurchaseOrderList({ orders }: PurchaseOrderListProps) {
  return (
    <DataTable
      columns={[
        { key: "id", label: "PO #" },
        { key: "vendorName", label: "Vendor" },
        { key: "materialName", label: "Material" },
        { key: "quantity", label: "Qty" },
        { key: "total", label: "Total", render: (o: PurchaseOrder) => `S$${o.total.toLocaleString()}` },
        { key: "siteName", label: "Site" },
        { key: "orderDate", label: "Order Date" },
        { key: "status", label: "Status", render: (o: PurchaseOrder) => (
          <StatusBadge label={o.status} variant={statusVariant[o.status]} />
        )},
      ]}
      data={orders}
      keyExtractor={(o) => o.id}
    />
  )
}
