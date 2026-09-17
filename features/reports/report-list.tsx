"use client"

import Link from "next/link"
import { BarChart3, TrendingUp, Users, Package, Handshake, Key, Clock } from "lucide-react"
import type { ReportTemplate } from "@/types/reports"

const typeIcons: Record<string, typeof BarChart3> = {
  financial: TrendingUp,
  progress: BarChart3,
  worker: Users,
  material: Package,
  sales: Handshake,
  rental: Key,
}

interface ReportListProps {
  reports: ReportTemplate[]
}

export function ReportList({ reports }: ReportListProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {reports.map((report) => {
        const Icon = typeIcons[report.type] || BarChart3
        return (
          <Link
            key={report.id}
            href={`/reports/${report.id.toLowerCase()}`}
            className="block rounded-xl border p-4 transition-colors hover:bg-accent/50"
          >
            <div className="flex items-start gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="size-5 text-primary" />
              </div>
              <div className="flex-1 space-y-1">
                <h3 className="font-medium">{report.name}</h3>
                <p className="text-xs text-muted-foreground">{report.description}</p>
                {report.lastGenerated && (
                  <div className="flex items-center gap-1 pt-1 text-xs text-muted-foreground">
                    <Clock className="size-3" />
                    <span>Generated: {report.lastGenerated}</span>
                  </div>
                )}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
