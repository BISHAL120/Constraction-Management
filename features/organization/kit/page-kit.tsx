"use client"

import type { ReactNode } from "react"
import { cx } from "@/utils/cx"

/** Consistent page wrapper: padding, vertical rhythm, no horizontal overflow. */
export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6", className)}>{children}</div>
}

/** Card surface. */
export function Panel({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cx(
        "flex min-w-0 flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-4 md:p-6",
        className,
      )}
    >
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            {title && <h2 className="text-title-3-semibold text-text-primary">{title}</h2>}
            {description && <p className="text-body-regular text-text-secondary">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  )
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-3xl border border-border-button-default bg-background-primary-default p-4">
      <span className="text-body-regular text-text-secondary">{label}</span>
      <span className="truncate text-title-2-medium text-text-primary">{value}</span>
      {hint && <span className="text-caption-1-medium text-text-tertiary">{hint}</span>}
    </div>
  )
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>
}
