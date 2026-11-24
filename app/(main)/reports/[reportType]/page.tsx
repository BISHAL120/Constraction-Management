"use client"

import { Suspense } from "react"
import { useParams } from "next/navigation"
import { PageShell } from "@/features/organization/kit/page-kit"
import { ReportViewer } from "@/features/reports/report-viewer"

export default function ReportDetailPage() {
  const { reportType } = useParams<{ reportType: string }>()
  return (
    <PageShell>
      <Suspense fallback={null}>
        <ReportViewer slug={reportType} />
      </Suspense>
    </PageShell>
  )
}
