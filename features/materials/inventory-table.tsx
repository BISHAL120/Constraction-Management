"use client"

import { DataTable } from "@/features/shared/data-table"
import { StockAlertBadge } from "./stock-alert-badge"
import type { Material } from "@/types/materials"

interface InventoryTableProps {
  materials: Material[]
}

export function InventoryTable({ materials }: InventoryTableProps) {
  return (
    <DataTable
      columns={[
        { key: "name", label: "Material" },
        { key: "category", label: "Category" },
        { key: "stock", label: "Stock", render: (m: Material) => `${m.stock} ${m.unit}` },
        { key: "unitPrice", label: "Unit Price", render: (m: Material) => `S$${m.unitPrice}` },
        { key: "siteName", label: "Site" },
        { key: "lastRestocked", label: "Last Restocked" },
        { key: "stock", label: "Status", render: (m: Material) => (
          <StockAlertBadge stock={m.stock} minStock={m.minStock} />
        )},
      ]}
      data={materials}
      keyExtractor={(m) => m.id}
    />
  )
}
