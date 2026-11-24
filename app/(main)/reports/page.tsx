import { PageHeader } from "@/features/shared/page-header"
import { PageShell } from "@/features/organization/kit/page-kit"
import { ReportList } from "@/features/reports/report-list"

export default function ReportsPage() {
  return (
    <PageShell>
      <PageHeader title="Reports" description="Live reports built from your sites, finances and people" />
      <ReportList />
    </PageShell>
  )
}
