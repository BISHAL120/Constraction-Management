import type { ReactNode } from "react"
import { cx } from "@/utils/cx"

/** Standard dashboard panel: title row (with optional actions) over free content. */
export function DashCard({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cx(
        "flex min-w-0 flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-4 md:p-5",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-headline-medium text-text-primary">{title}</h2>
          {description && <p className="text-body-2-regular text-text-secondary">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}
