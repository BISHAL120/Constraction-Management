import type { VendorProfile } from "@/types/ops-ext"
import { daysUntil } from "@/features/ops-kit/format"
import type { Tone } from "@/features/ops-kit/ui"

export const TRADES = ["Materials", "Subcontractor", "Electrical", "Plumbing", "HVAC", "Interior", "Landscaping", "Equipment", "Other"]

export const defaultProfile = (id: string, rating = 3): VendorProfile => ({
  id, quality: rating, price: rating, delivery: rating, safety: rating, blacklisted: false,
  prequal: { licence: false, insurance: false, safety: false, references: false, financials: false },
})

export const avgRating = (p: VendorProfile) => Math.round(((p.quality + p.price + p.delivery + p.safety) / 4) * 10) / 10

export function expiryInfo(date?: string): { label: string; tone: Tone; days: number } {
  if (!date) return { label: "Not recorded", tone: "neutral", days: Infinity }
  const d = daysUntil(date)
  if (d < 0) return { label: `Expired ${-d}d ago`, tone: "danger", days: d }
  if (d <= 30) return { label: `Expires in ${d}d`, tone: "warning", days: d }
  return { label: "Valid", tone: "success", days: d }
}

export const prequalScore = (p: VendorProfile) => Object.values(p.prequal).filter(Boolean).length

export const PREQUAL_LABELS: Record<keyof VendorProfile["prequal"], string> = {
  licence: "Trade licence verified",
  insurance: "Insurance certificate on file",
  safety: "Safety record reviewed (bizSAFE)",
  references: "Client references checked",
  financials: "Financial standing reviewed",
}
