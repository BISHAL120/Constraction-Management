"use client"

import { useParams } from "next/navigation"
import { SiteDetail } from "@/features/sites/site-detail"

export default function SiteDetailPage() {
  const params = useParams<{ siteId: string }>()
  return <SiteDetail siteId={params.siteId} />
}
