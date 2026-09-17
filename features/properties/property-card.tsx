"use client"

import Link from "next/link"
import { Bed, Bath, Maximize, Compass } from "lucide-react"
import { StatusBadge } from "@/features/shared/status-badge"
import { UnitStatus } from "@/types"
import type { PropertyUnit } from "@/types/properties"

const statusVariant: Record<UnitStatus, "success" | "warning" | "danger" | "info" | "neutral"> = {
  [UnitStatus.Available]: "success",
  [UnitStatus.Booked]: "info",
  [UnitStatus.Sold]: "neutral",
  [UnitStatus.Rented]: "warning",
  [UnitStatus.UnderMaintenance]: "danger",
}

interface PropertyCardProps {
  unit: PropertyUnit
}

export function PropertyCard({ unit }: PropertyCardProps) {
  return (
    <Link
      href={`/properties/${unit.id}`}
      className="block rounded-xl border p-4 transition-colors hover:bg-accent/50"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium">{unit.name}</h3>
          <p className="text-xs text-muted-foreground">{unit.siteName}</p>
        </div>
        <StatusBadge label={unit.status} variant={statusVariant[unit.status]} />
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2 text-xs text-muted-foreground">
        <div className="flex flex-col items-center gap-1 rounded-lg bg-muted p-2">
          <Bed className="size-4" />
          <span>{unit.bedrooms}</span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-lg bg-muted p-2">
          <Bath className="size-4" />
          <span>{unit.bathrooms}</span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-lg bg-muted p-2">
          <Maximize className="size-4" />
          <span>{unit.size}</span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-lg bg-muted p-2">
          <Compass className="size-4" />
          <span>{unit.facing}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="font-semibold">S${unit.price.toLocaleString()}</span>
        {unit.tenantName && <span className="text-xs text-muted-foreground">{unit.tenantName}</span>}
        {unit.buyerName && <span className="text-xs text-muted-foreground">{unit.buyerName}</span>}
      </div>
    </Link>
  )
}
