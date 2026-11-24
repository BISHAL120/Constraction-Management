import { Chip, type ChipColor } from "@/components/base/badges/chip"

type StatusVariant = "default" | "success" | "warning" | "danger" | "info" | "neutral"

const COLOR: Record<StatusVariant, ChipColor> = {
  default: "blue",
  success: "lime",
  warning: "yellow",
  danger: "rose",
  info: "cyan",
  neutral: "neutral",
}

interface StatusBadgeProps {
  label: string
  variant?: StatusVariant | null
  className?: string
}

export function StatusBadge({ label, variant, className }: StatusBadgeProps) {
  return (
    <Chip variant="bold" color={COLOR[variant ?? "default"]} className={className}>
      {label}
    </Chip>
  )
}
