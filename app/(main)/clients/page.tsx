import { PageHeader } from "@/features/shared/page-header"
import { PageShell } from "@/features/commercial/ui"
import { ClientList } from "@/features/clients/client-list"

export default function ClientsPage() {
  return (
    <PageShell>
      <PageHeader title="Clients" description="Accounts, contacts, activity, follow-ups and opportunities" />
      <ClientList />
    </PageShell>
  )
}
