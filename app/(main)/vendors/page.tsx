"use client"

import { PageHeader } from "@/features/shared/page-header"
import { VendorList } from "@/features/vendors/vendor-list"
import { vendorsData } from "@/constants/vendors"

export default function VendorsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Vendors" description="Vendor and subcontractor directory management" />
      <VendorList vendors={vendorsData} />
    </div>
  )
}
