"use client"

import type { ActivityLog } from "@/types/projects"

const activityIcons: Record<ActivityLog["type"], string> = {
  progress: "bg-emerald-100 text-emerald-600",
  issue: "bg-red-100 text-red-600",
  approval: "bg-blue-100 text-blue-600",
  change: "bg-amber-100 text-amber-600",
  inspection: "bg-purple-100 text-purple-600",
}

interface ActivityLogListProps {
  logs: ActivityLog[]
  limit?: number
}

export function ActivityLogList({ logs, limit }: ActivityLogListProps) {
  const displayedLogs = limit ? logs.slice(0, limit) : logs

  if (displayedLogs.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-muted-foreground">
        No activity logs yet.
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {displayedLogs.map((log) => (
        <div
          key={log.id}
          className="flex items-start gap-3 rounded-xl border p-3"
        >
          <div
            className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${activityIcons[log.type]}`}
          >
            <span className="text-[10px] font-bold uppercase">
              {log.type[0]}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">{log.title}</p>
              <span className="shrink-0 text-xs text-muted-foreground">
                {log.date}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {log.description}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              by {log.user}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
