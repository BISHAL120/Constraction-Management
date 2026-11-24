import { ListSkeleton, PageShell } from "@/features/commercial/ui"

export default function Loading() {
  return (
    <PageShell>
      <ListSkeleton rows={6} />
    </PageShell>
  )
}
