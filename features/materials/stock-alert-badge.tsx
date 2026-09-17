import { StatusBadge } from "@/features/shared/status-badge"

interface StockAlertBadgeProps {
  stock: number
  minStock: number
}

export function StockAlertBadge({ stock, minStock }: StockAlertBadgeProps) {
  if (stock === 0) return <StatusBadge label="Out of Stock" variant="danger" />
  if (stock <= minStock) return <StatusBadge label="Low Stock" variant="warning" />
  return <StatusBadge label="In Stock" variant="success" />
}
