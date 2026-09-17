"use client"

import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { ReportViewer } from "@/features/reports/report-viewer"
import { reportData } from "@/constants/reports"

export default function ReportDetailPage() {
  const params = useParams()
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title={`Report: ${params.reportType}`} description="Detailed report view" />
      <ReportViewer data={reportData} />
    </div>
  )
}
