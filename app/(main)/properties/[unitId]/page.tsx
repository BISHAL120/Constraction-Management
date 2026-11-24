"use client"

import { useParams } from "next/navigation"
import { PropertyDetail } from "@/features/properties/property-detail"

export default function UnitDetailPage() {
  const params = useParams<{ unitId: string }>()
  return <PropertyDetail unitId={params.unitId} />
}
