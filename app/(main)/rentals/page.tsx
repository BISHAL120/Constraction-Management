import { PageHeader } from "@/features/shared/page-header"
import { PageShell } from "@/features/commercial/ui"
import { RentalHub } from "@/features/rentals/rental-hub"

export default function RentalsPage() {
  return (
    <PageShell>
      <PageHeader title="Rentals" description="Leases, rent collection, maintenance and occupancy" />
      <RentalHub />
    </PageShell>
  )
}
