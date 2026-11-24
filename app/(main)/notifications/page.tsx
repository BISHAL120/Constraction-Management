import { PageHeader } from "@/features/shared/page-header"
import { NotificationList } from "@/features/notifications/notification-list"
import { PageShell } from "@/features/organization/kit/page-kit"

export default function NotificationsPage() {
  return (
    <PageShell>
      <PageHeader title="Notifications" description="Alerts generated from your sites, projects and payments" />
      <NotificationList />
    </PageShell>
  )
}
