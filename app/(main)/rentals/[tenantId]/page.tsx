"use client"

import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { TenantDetail } from "@/features/rentals/tenant-detail"
import { LeaseDetails } from "@/features/rentals/lease-details"
import { RentCollection } from "@/features/rentals/rent-collection"
import { tenantsData, leaseData, rentPaymentsData } from "@/constants/rentals"
import { Users } from "lucide-react"

export default function TenantDetailPage() {
  const params = useParams()
  const tenant = tenantsData.find((t) => t.id === params.tenantId)
  const leases = leaseData.filter((l) => l.tenantName === tenant?.name)
  const payments = rentPaymentsData.filter((p) => p.tenantName === tenant?.name)

  if (!tenant) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Tenant Not Found" description="The requested tenant could not be found." />
        <EmptyState icon={Users} title="Tenant not found" />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <TenantDetail tenant={tenant} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LeaseDetails leases={leases} />
        <RentCollection payments={payments} />
      </div>
    </div>
  )
}
