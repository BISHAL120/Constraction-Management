"use client"

import { useState, useMemo } from "react"
import { FilterBar } from "@/features/shared/filter-bar"
import { EmptyState } from "@/features/shared/empty-state"
import { NotificationItem } from "./notification-item"
import { Bell } from "lucide-react"
import type { Notification } from "@/types/notifications"

const typeFilters = [
  { label: "All", value: "all" },
  { label: "Unread", value: "unread" },
  { label: "Tasks", value: "task" },
  { label: "Payments", value: "payment" },
  { label: "Approvals", value: "approval" },
  { label: "Alerts", value: "alert" },
]

interface NotificationListProps {
  notifications: Notification[]
}

export function NotificationList({ notifications }: NotificationListProps) {
  const [filter, setFilter] = useState("all")

  const filtered = useMemo(() => {
    if (filter === "unread") return notifications.filter((n) => !n.read)
    if (filter === "all") return notifications
    return notifications.filter((n) => n.type === filter)
  }, [notifications, filter])

  return (
    <div className="space-y-4">
      <FilterBar options={typeFilters} selected={filter} onChange={setFilter} />
      {filtered.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
      ) : (
        <div className="space-y-1">
          {filtered.map((notification) => (
            <NotificationItem key={notification.id} notification={notification} />
          ))}
        </div>
      )}
    </div>
  )
}
