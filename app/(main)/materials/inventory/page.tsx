"use client"

import { PageHeader } from "@/features/shared/page-header"
import { InventoryTable } from "@/features/materials/inventory-table"
import { materialsData } from "@/constants/materials"

export default function InventoryPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Inventory" description="Stock levels and warehouse management" />
      <InventoryTable materials={materialsData} />
    </div>
  )
}
