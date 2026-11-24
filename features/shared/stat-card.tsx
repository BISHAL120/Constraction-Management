import type { ComponentType } from "react"
import { RiArrowDownLine, RiArrowUpLine } from "@remixicon/react"
import { Chip } from "@/components/base/badges/chip"
import { cx } from "@/utils/cx"

type IconComponent = ComponentType<{ className?: string }>

interface StatCardProps {
  title: string
  value: string | number
  icon: IconComponent
  trend?: {
    value: number
    positive: boolean
  }
  /** Small caption under the value (e.g. "vs last month"). */
  description?: string
  className?: string
}

/** KPI tile: icon, label, big value and an optional delta chip. */
export function StatCard({ title, value, icon: Icon, trend, description, className }: StatCardProps) {
  return (
    <div
      className={cx(
        "flex min-w-0 flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background-secondary-default">
          <Icon className="size-4 text-foreground-icon-secondary" />
        </span>
        <span className="min-w-0 truncate text-body-medium text-text-secondary">{title}</span>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <span className="min-w-0 truncate text-title-1-semibold text-text-primary tabular-nums">{value}</span>
        {trend && (
          <Chip variant="bold" color={trend.positive ? "lime" : "rose"} className="gap-0.5">
            {trend.positive ? <RiArrowUpLine className="size-3.5" aria-hidden /> : <RiArrowDownLine className="size-3.5" aria-hidden />}
            {Math.abs(trend.value)}%
          </Chip>
        )}
      </div>
      {description && <p className="text-caption-1-medium text-text-tertiary">{description}</p>}
    </div>
  )
}
