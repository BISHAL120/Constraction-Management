"use client"

import { PageHeader } from "@/features/shared/page-header"
import { RentalOverview } from "@/features/rentals/rental-overview"
import { TenantList } from "@/features/rentals/tenant-list"
import { RentCollection } from "@/features/rentals/rent-collection"
import { tenantsData, rentPaymentsData } from "@/constants/rentals"

export default function RentalsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Rentals" description="Tenant management, lease agreements, and rent collection" />
      <RentalOverview tenants={tenantsData} payments={rentPaymentsData} />
      <TenantList tenants={tenantsData} />
      <RentCollection payments={rentPaymentsData} />
    </div>
  )
}
