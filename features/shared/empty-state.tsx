import type { ComponentType } from "react"
import { RiAddLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { cx } from "@/utils/cx"

interface EmptyStateProps {
  icon: ComponentType<{ className?: string }>
  title: string
  description?: string
  action?: {
    label: string
    onClick?: () => void
  }
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cx(
        "flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border-button-default px-4 py-12 sm:py-16",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-background-secondary-default">
        <Icon className="size-6 text-foreground-icon-secondary" />
      </div>
      <div className="flex flex-col items-center gap-1 text-center">
        <h3 className="text-body-medium text-text-primary">{title}</h3>
        {description && <p className="max-w-sm text-body-2-regular text-text-secondary">{description}</p>}
      </div>
      {action && (
        <Button size="small" leadingIcon={RiAddLine} onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
