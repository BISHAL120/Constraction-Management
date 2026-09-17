import { StatusBadge } from "@/features/shared/status-badge"
import { SiteStatus } from "@/types"

const statusVariant: Record<SiteStatus, "success" | "warning" | "danger" | "info" | "neutral"> = {
  [SiteStatus.Planning]: "info",
  [SiteStatus.UnderConstruction]: "warning",
  [SiteStatus.Completed]: "success",
  [SiteStatus.HandedOver]: "neutral",
  [SiteStatus.OnHold]: "danger",
}

interface SiteStatusBadgeProps {
  status: SiteStatus
}

export function SiteStatusBadge({ status }: SiteStatusBadgeProps) {
  return <StatusBadge label={status} variant={statusVariant[status]} />
}
