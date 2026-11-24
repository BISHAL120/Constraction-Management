import { PageHeader } from "@/features/shared/page-header"
import { PageShell, SubNav } from "@/features/commercial/ui"
import { BookingList } from "@/features/sales/booking-list"

export default function Page() {
  return (
    <PageShell>
      <PageHeader title="Bookings" description="Reservation, agreement and payment schedule flow" />
      <SubNav links={[{ href: "/sales", label: "Pipeline" }, { href: "/sales/bookings", label: "Bookings" }, { href: "/sales/installments", label: "Installments" }]} />
      <BookingList />
    </PageShell>
  )
}
