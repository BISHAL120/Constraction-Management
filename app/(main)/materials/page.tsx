"use client"

import { PageHeader } from "@/features/shared/page-header"
import { MaterialDashboard } from "@/features/materials/material-dashboard"
import { InventoryTable } from "@/features/materials/inventory-table"
import { materialsData, materialVendorsData, purchaseOrdersData } from "@/constants/materials"

export default function MaterialsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Materials" description="Material catalog and inventory management" />
      <MaterialDashboard materials={materialsData} vendors={materialVendorsData} orders={purchaseOrdersData} />
      <InventoryTable materials={materialsData} />
    </div>
  )
}
