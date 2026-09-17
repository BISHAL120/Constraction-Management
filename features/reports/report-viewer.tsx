"use client"

import type { ReportData } from "@/types/reports"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ReportViewerProps {
  data: ReportData
}

export function ReportViewer({ data }: ReportViewerProps) {
  const chartData = Object.entries(data.summary).map(([name, value]) => ({
    name,
    value: typeof value === "string" && value.startsWith("S$") ? Number.parseInt(value.replace(/[S$,]/g, "")) : typeof value === "number" ? value : 0,
    display: value,
  }))

  return (
    <div className="space-y-6">
      <div className="rounded-xl border p-4">
        <h2 className="font-heading text-lg font-semibold">{data.title}</h2>
        <p className="text-sm text-muted-foreground">Generated: {data.generatedDate}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(data.summary).map(([key, value]) => (
          <div key={key} className="rounded-xl border p-4">
            <p className="text-xs text-muted-foreground">{key}</p>
            <p className="mt-1 text-xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border p-4">
        <h3 className="mb-4 text-sm font-medium">Report Preview</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                formatter={(_value, _name, props) => [(props as { payload: { display: string } }).payload.display, ""]}
                contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", background: "var(--popover)" }}
              />
              <Bar dataKey="value" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
