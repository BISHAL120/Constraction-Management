"use client"

import { cn } from "@/lib/utils"
import { Bell, CreditCard, ClipboardCheck, AlertTriangle, Info } from "lucide-react"
import type { Notification } from "@/types/notifications"

const typeIcons = {
  task: ClipboardCheck,
  payment: CreditCard,
  approval: ClipboardCheck,
  alert: AlertTriangle,
  info: Info,
}

const typeColors = {
  task: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
  payment: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
  approval: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
  alert: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  info: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const hours = Math.floor(diff / 3600000)
  if (hours < 1) return "Just now"
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

interface NotificationItemProps {
  notification: Notification
}

export function NotificationItem({ notification }: NotificationItemProps) {
  const Icon = typeIcons[notification.type]

  return (
    <div className={cn(
      "flex items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-accent/50",
      !notification.read && "border-l-2 border-l-primary bg-accent/30"
    )}>
      <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", typeColors[notification.type])}>
        <Icon className="size-4" />
      </div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <h4 className={cn("text-sm", !notification.read && "font-medium")}>{notification.title}</h4>
          <span className="text-xs text-muted-foreground">{timeAgo(notification.createdAt)}</span>
        </div>
        <p className="text-sm text-muted-foreground">{notification.message}</p>
      </div>
    </div>
  )
}
