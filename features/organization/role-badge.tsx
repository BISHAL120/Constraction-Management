import { StatusBadge } from "@/features/shared/status-badge"
import { UserRole } from "@/types"

const roleVariant: Record<UserRole, "success" | "warning" | "danger" | "info" | "neutral" | "default"> = {
  [UserRole.Owner]: "danger",
  [UserRole.Admin]: "default",
  [UserRole.SiteManager]: "info",
  [UserRole.TeamLead]: "warning",
  [UserRole.Worker]: "neutral",
  [UserRole.Accountant]: "success",
  [UserRole.Client]: "neutral",
}

interface RoleBadgeProps {
  role: UserRole
}

export function RoleBadge({ role }: RoleBadgeProps) {
  return <StatusBadge label={role} variant={roleVariant[role]} />
}
