import type { ReactNode } from "react"
import { cx } from "@/utils/cx"

interface PageHeaderProps {
  title: string
  description?: string
  /** Buttons rendered on the right (wrap below the title on mobile). */
  actions?: ReactNode
  className?: string
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cx("flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4", className)}>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-title-2-semibold text-text-primary">{title}</h1>
        {description && <p className="text-body-regular text-text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
