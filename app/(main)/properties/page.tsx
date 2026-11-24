import { PageHeader } from "@/features/shared/page-header"
import { PropertyList } from "@/features/properties/property-list"
import { PageShell } from "@/features/commercial/ui"

export default function PropertiesPage() {
  return (
    <PageShell>
      <PageHeader title="Properties" description="Units, stacking plan, price list and facility maintenance" />
      <PropertyList />
    </PageShell>
  )
}
