"use client"

import { useState } from "react"
import Link from "next/link"
import { RiAlertLine, RiArrowRightSLine, RiCheckboxCircleLine } from "@remixicon/react"
import { Counter } from "@/components/base/badges/counter"
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control"
import { cx } from "@/utils/cx"
import { DashCard } from "./dash-card"
import type { AttentionKind } from "./use-dashboard-data"
import type { DashboardData } from "./dashboard-view"

const TABS: { id: AttentionKind; label: string; empty: string }[] = [
  { id: "tasks", label: "Overdue tasks", empty: "No overdue tasks" },
  { id: "payments", label: "Payments", empty: "No overdue payments" },
  { id: "stock", label: "Low stock", empty: "Stock levels are healthy" },
  { id: "expiring", label: "Expiring", empty: "Nothing expiring in the next 90 days" },
]

export function NeedsAttention({ data }: { data: DashboardData }) {
  const [tab, setTab] = useState<AttentionKind>("tasks")
  const items = data.attention[tab]
  const total = Object.values(data.attention).reduce((a, l) => a + l.length, 0)
  const active = TABS.find((t) => t.id === tab)!

  return (
    <DashCard
      title="Needs attention"
      description={total === 0 ? "Everything is on track" : `${total} item${total === 1 ? "" : "s"} need action`}
      actions={total > 0 ? <RiAlertLine className="size-5 text-notification-error-foreground" aria-hidden /> : undefined}
    >
      <div className="-mx-1 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none]">
        <SegmentedControl
          aria-label="Attention category"
          selectedKeys={[tab]}
          onSelectionChange={(keys) => {
            const next = [...(keys as Set<string>)][0] as AttentionKind | undefined
            if (next) setTab(next)
          }}
        >
          {TABS.map((t) => (
            <SegmentedControlItem key={t.id} id={t.id}>
              <span className="inline-flex items-center gap-1.5">
                {t.label}
                <Counter>{data.attention[t.id].length}</Counter>
              </span>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <RiCheckboxCircleLine className="size-6 text-notification-success-foreground" aria-hidden />
          <p className="text-body-2-regular text-text-secondary">{active.empty}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-1">
          {items.slice(0, 5).map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="flex min-h-12 items-center gap-3 rounded-2xl p-2 outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <span
                  className={cx(
                    "size-2 shrink-0 rounded-full",
                    item.tone === "danger" ? "bg-notification-error-foreground" : "bg-chart-8-active",
                  )}
                  aria-hidden
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body-medium text-text-primary">{item.title}</span>
                  <span className="truncate text-body-2-regular text-text-secondary">{item.detail}</span>
                </span>
                <RiArrowRightSLine className="size-4 shrink-0 text-foreground-icon-tertiary rtl:rotate-180" aria-hidden />
              </Link>
            </li>
          ))}
          {items.length > 5 && <li className="px-2 pt-1 text-caption-1-medium text-text-tertiary">+{items.length - 5} more</li>}
        </ul>
      )}
    </DashCard>
  )
}
