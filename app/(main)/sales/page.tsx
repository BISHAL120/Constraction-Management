import { PageHeader } from "@/features/shared/page-header"
import { PageShell, SubNav } from "@/features/commercial/ui"
import { SalesHub } from "@/features/sales/sales-hub"

export default function Page() {
  return (
    <PageShell>
      <PageHeader title="Sales" description="Lead pipeline, forecast, agents and commission" />
      <SubNav links={[{ href: "/sales", label: "Pipeline" }, { href: "/sales/bookings", label: "Bookings" }, { href: "/sales/installments", label: "Installments" }]} />
      <SalesHub />
    </PageShell>
  )
}
