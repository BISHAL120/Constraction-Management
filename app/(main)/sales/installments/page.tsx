import { PageHeader } from "@/features/shared/page-header"
import { PageShell, SubNav } from "@/features/commercial/ui"
import { InstallmentPlanView } from "@/features/sales/installment-plan"

export default function Page() {
  return (
    <PageShell>
      <PageHeader title="Installments" description="Payment schedules, collections and overdue tracking" />
      <SubNav links={[{ href: "/sales", label: "Pipeline" }, { href: "/sales/bookings", label: "Bookings" }, { href: "/sales/installments", label: "Installments" }]} />
      <InstallmentPlanView />
    </PageShell>
  )
}
