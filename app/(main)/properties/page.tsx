"use client"

import { PageHeader } from "@/features/shared/page-header"
import { PropertyList } from "@/features/properties/property-list"
import { propertiesData } from "@/constants/properties"

export default function PropertiesPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Properties" description="Manage units, flats, and property assets" />
      <PropertyList units={propertiesData} />
    </div>
  )
}
