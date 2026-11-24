"use client"

import { useParams } from "next/navigation"
import { VendorDetail } from "@/features/vendors/vendor-detail"

export default function VendorDetailPage() {
  const params = useParams<{ vendorId: string }>()
  return <VendorDetail vendorId={params.vendorId} />
}
