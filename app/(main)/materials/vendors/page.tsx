"use client"

import { PageHeader } from "@/features/shared/page-header"
import { VendorTable } from "@/features/materials/vendor-table"
import { materialVendorsData } from "@/constants/materials"

export default function MaterialVendorsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Material Vendors" description="Supplier directory and price management" />
      <VendorTable vendors={materialVendorsData} />
    </div>
  )
}
