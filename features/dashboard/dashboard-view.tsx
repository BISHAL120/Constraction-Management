"use client"

import { useState } from "react"
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control"
import { PageHeader } from "@/features/shared/page-header"
import { ChartsSection } from "./charts-section"
import { NeedsAttention } from "./needs-attention"
import { OverviewStats } from "./overview-stats"
import { QuickActions } from "./quick-actions"
import { RecentActivity } from "./recent-activity"
import { UpcomingTasks } from "./upcoming-tasks"
import { RANGE_LABELS, useDashboardData, type RangeKey } from "./use-dashboard-data"

export type DashboardData = ReturnType<typeof useDashboardData>

const RANGE_SHORT: Record<RangeKey, string> = { "30d": "30D", "90d": "90D", ytd: "YTD", all: "All" }

export function DashboardView() {
  const [range, setRange] = useState<RangeKey>("all")
  const data = useDashboardData(range)

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <PageHeader
        title="Dashboard"
        description={`Overview of your operations - ${RANGE_LABELS[range].toLowerCase()}`}
        actions={
          <SegmentedControl
            aria-label="Date range"
            selectedKeys={[range]}
            onSelectionChange={(keys) => {
              const next = [...(keys as Set<string>)][0] as RangeKey | undefined
              if (next) setRange(next)
            }}
          >
            {(Object.keys(RANGE_LABELS) as RangeKey[]).map((k) => (
              <SegmentedControlItem key={k} id={k} aria-label={RANGE_LABELS[k]}>
                {RANGE_SHORT[k]}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        }
      />
      <OverviewStats data={data} />
      <div className="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-2">
        <NeedsAttention data={data} />
        <QuickActionsAndTasks data={data} />
      </div>
      <ChartsSection data={data} />
      <RecentActivity activities={data.activity} asOf={data.asOf} />
    </div>
  )
}

function QuickActionsAndTasks({ data }: { data: DashboardData }) {
  return (
    <div className="flex min-w-0 flex-col gap-4 md:gap-6">
      <QuickActions />
      <UpcomingTasks tasks={data.upcoming} asOf={data.asOf} />
    </div>
  )
}
