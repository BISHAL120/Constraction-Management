"use client"

import { MapPin, HardHat, Users, DollarSign, ClipboardCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ActivityItem } from "@/types/dashboard"

const activityIcons = {
  site: MapPin,
  project: HardHat,
  worker: Users,
  payment: DollarSign,
  task: ClipboardCheck,
}

const activityColors = {
  site: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
  project: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
  worker: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
  payment: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
  task: "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400",
}

function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 60) return `S${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `S${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

interface RecentActivityProps {
  activities: ActivityItem[]
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="mb-4 text-sm font-medium">Recent Activity</h3>
      <div className="space-y-3">
        {activities.map((activity) => {
          const Icon = activityIcons[activity.type]
          return (
            <div key={activity.id} className="flex items-start gap-3">
              <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", activityColors[activity.type])}>
                <Icon className="size-4" />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm leading-snug">{activity.message}</p>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  <span>{activity.user}</span>
                  <span>·</span>
                  <span>{timeAgo(activity.timestamp)}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
