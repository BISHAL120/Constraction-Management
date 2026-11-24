"use client"

import { useParams } from "next/navigation"
import { ClientDetail } from "@/features/clients/client-detail"

export default function ClientDetailPage() {
  const params = useParams<{ clientId: string }>()
  return <ClientDetail clientId={params.clientId} />
}
