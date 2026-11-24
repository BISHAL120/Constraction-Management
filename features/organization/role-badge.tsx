import { Chip, type ChipColor } from "@/components/base/badges/chip"
import { UserRole } from "@/types"

const roleColor: Record<UserRole, ChipColor> = {
  [UserRole.Owner]: "rose",
  [UserRole.Admin]: "purple",
  [UserRole.SiteManager]: "blue",
  [UserRole.TeamLead]: "yellow",
  [UserRole.Worker]: "neutral",
  [UserRole.Accountant]: "lime",
  [UserRole.Client]: "cyan",
}

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <Chip variant="caption" color={roleColor[role] ?? "neutral"}>
      {role}
    </Chip>
  )
}
