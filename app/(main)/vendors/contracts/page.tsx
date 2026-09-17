"use client"

import { PageHeader } from "@/features/shared/page-header"
import { ContractList } from "@/features/vendors/contract-list"
import { vendorContractsData } from "@/constants/vendors"

export default function ContractsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Contracts" description="Vendor contracts, rate cards, and terms management" />
      <ContractList contracts={vendorContractsData} />
    </div>
  )
}
