import { Skeleton } from "@/components/base/skeleton/skeleton"
import { cx } from "@/utils/cx"

interface LoadingSkeletonProps {
  className?: string
  variant?: "card" | "table" | "detail"
  count?: number
}

export function LoadingSkeleton({ className, variant = "card", count = 4 }: LoadingSkeletonProps) {
  if (variant === "table") {
    return (
      <div className={cx("flex flex-col gap-3", className)}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-8 flex-1" />
            <Skeleton className="hidden h-8 flex-1 sm:block" />
            <Skeleton className="h-8 w-20 sm:w-24" />
          </div>
        ))}
      </div>
    )
  }

  if (variant === "detail") {
    return (
      <div className={cx("flex flex-col gap-6", className)}>
        <Skeleton shape="text" className="h-8 w-48" />
        <Skeleton shape="text" className="h-4 w-72 max-w-full" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className={cx("grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4"
        >
          <Skeleton shape="text" className="h-4 w-24" />
          <Skeleton shape="text" className="h-8 w-16" />
          <Skeleton shape="text" className="h-3 w-32" />
        </div>
      ))}
    </div>
  )
}
