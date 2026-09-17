import { StatusBadge } from "@/features/shared/status-badge"
import { WorkType } from "@/types"

const workTypeVariant: Record<WorkType, "success" | "warning" | "danger" | "info" | "neutral" | "default"> = {
  [WorkType.Construction]: "default",
  [WorkType.Plumbing]: "info",
  [WorkType.Electrical]: "warning",
  [WorkType.Interior]: "success",
  [WorkType.Painting]: "neutral",
  [WorkType.Landscaping]: "neutral",
  [WorkType.Roofing]: "danger",
  [WorkType.HVAC]: "info",
}

interface WorkTypeBadgeProps {
  workType: WorkType
}

export function WorkTypeBadge({ workType }: WorkTypeBadgeProps) {
  return <StatusBadge label={workType} variant={workTypeVariant[workType]} />
}
