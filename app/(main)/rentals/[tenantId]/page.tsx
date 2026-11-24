"use client"

import { useParams } from "next/navigation"
import { TenantDetail } from "@/features/rentals/tenant-detail"

export default function TenantDetailPage() {
  const params = useParams<{ tenantId: string }>()
  return <TenantDetail tenantId={params.tenantId} />
}
