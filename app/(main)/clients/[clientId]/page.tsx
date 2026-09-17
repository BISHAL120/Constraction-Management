"use client"

import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { ClientDetail } from "@/features/clients/client-detail"
import { clientsData } from "@/constants/clients"
import { projectsData } from "@/constants/projects"
import { Building2 } from "lucide-react"

export default function ClientDetailPage() {
  const params = useParams()
  const client = clientsData.find((c) => c.id === params.clientId)

  if (!client) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Client Not Found" />
        <EmptyState icon={Building2} title="Client not found" />
      </div>
    )
  }

  const clientProjects = projectsData.filter((p) =>
    client.projectIds.includes(p.id)
  )

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title={client.companyName} description={`Managed by ${client.relationshipManager}`} />
      <ClientDetail client={client} projects={clientProjects} />
    </div>
  )
}
