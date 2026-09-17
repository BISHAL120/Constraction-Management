"use client"

import { PageHeader } from "@/features/shared/page-header"
import { NotificationList } from "@/features/notifications/notification-list"
import { notificationsData } from "@/constants/notifications"

export default function NotificationsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Notifications" description="In-app notifications and alerts" />
      <NotificationList notifications={notificationsData} />
    </div>
  )
}
