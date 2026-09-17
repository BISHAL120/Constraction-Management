"use client"

import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { VendorDetail } from "@/features/vendors/vendor-detail"
import { ContractList } from "@/features/vendors/contract-list"
import { vendorsData, vendorContractsData } from "@/constants/vendors"
import { Truck } from "lucide-react"

export default function VendorDetailPage() {
  const params = useParams()
  const vendor = vendorsData.find((v) => v.id === params.vendorId)
  const contracts = vendorContractsData.filter((c) => c.vendorName === vendor?.name)

  if (!vendor) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Vendor Not Found" />
        <EmptyState icon={Truck} title="Vendor not found" />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <VendorDetail vendor={vendor} />
      <ContractList contracts={contracts} />
    </div>
  )
}
