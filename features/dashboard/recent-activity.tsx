"use client"

import type { ComponentType } from "react"
import Link from "next/link"
import { formatDistance } from "date-fns"
import {
  RiBox3Line,
  RiMapPin2Line,
  RiMoneyDollarCircleLine,
  RiTaskLine,
  RiTeamLine,
  RiToolsLine,
} from "@remixicon/react"
import { EmptyState } from "@/features/shared/empty-state"
import { DashCard } from "./dash-card"
import type { ActivityEntry, ActivityKind } from "./use-dashboard-data"

const ICONS: Record<ActivityKind, ComponentType<{ className?: string }>> = {
  site: RiMapPin2Line,
  project: RiToolsLine,
  worker: RiTeamLine,
  payment: RiMoneyDollarCircleLine,
  task: RiTaskLine,
  material: RiBox3Line,
}

export function RecentActivity({ activities, asOf }: { activities: ActivityEntry[]; asOf: Date }) {
  return (
    <DashCard title="Recent activity" description="Latest updates across projects, finance and field work">
      {activities.length === 0 ? (
        <EmptyState icon={RiTaskLine} title="No activity yet" />
      ) : (
        <ul className="flex flex-col gap-1">
          {activities.map((a) => {
            const Icon = ICONS[a.kind]
            return (
              <li key={a.id}>
                <Link
                  href={a.href}
                  className="flex items-start gap-3 rounded-2xl p-2 outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background-secondary-default">
                    <Icon className="size-4 text-foreground-icon-secondary" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-body-regular text-text-primary">{a.message}</span>
                    <span className="truncate text-caption-1-medium text-text-tertiary">
                      {a.user} - {formatDistance(a.at, asOf, { addSuffix: true })}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </DashCard>
  )
}
