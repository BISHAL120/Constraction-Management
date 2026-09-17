"use client"

import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { PropertyDetail } from "@/features/properties/property-detail"
import { propertiesData } from "@/constants/properties"
import { Building2 } from "lucide-react"

export default function UnitDetailPage() {
  const params = useParams()
  const unit = propertiesData.find((u) => u.id === params.unitId)

  if (!unit) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Unit Not Found" description="The requested unit could not be found." />
        <EmptyState icon={Building2} title="Unit not found" />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PropertyDetail unit={unit} />
    </div>
  )
}
