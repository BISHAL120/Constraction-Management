"use client"

import { PageHeader } from "@/features/shared/page-header"
import { ClientList } from "@/features/clients/client-list"
import { clientsData } from "@/constants/clients"

export default function ClientsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Clients" description="Manage client relationships, contacts, and project history" />
      <ClientList clients={clientsData} />
    </div>
  )
}
