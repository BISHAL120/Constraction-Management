import { Page, ListSkeleton, KpiSkeleton } from "@/features/ops-kit/ui"

export default function Loading() {
  return (
    <Page title="Tasks">
      <KpiSkeleton />
      <ListSkeleton />
    </Page>
  )
}
