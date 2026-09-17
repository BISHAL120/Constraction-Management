"use client"

import { PageHeader } from "@/features/shared/page-header"
import { ReportList } from "@/features/reports/report-list"
import { reportTemplatesData } from "@/constants/reports"

export default function ReportsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Reports" description="Analytics, financial reports, and performance dashboards" />
      <ReportList reports={reportTemplatesData} />
    </div>
  )
}
