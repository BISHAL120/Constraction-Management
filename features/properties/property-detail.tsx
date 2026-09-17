"use client"

import { Bed, Bath, Maximize, Compass, Building2, DollarSign } from "lucide-react"
import { StatCard } from "@/features/shared/stat-card"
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

interface PropertyDetailProps {
  unit: PropertyUnit
}

export function PropertyDetail({ unit }: PropertyDetailProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-semibold">{unit.name}</h1>
            <StatusBadge label={unit.status} variant={statusVariant[unit.status]} />
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Building2 className="size-4" />
            <span>{unit.siteName} · Floor {unit.floor}</span>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">{unit.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Bedrooms" value={unit.bedrooms} icon={Bed} />
        <StatCard title="Bathrooms" value={unit.bathrooms} icon={Bath} />
        <StatCard title="Size" value={`${unit.size} sq ft`} icon={Maximize} />
        <StatCard title="Facing" value={unit.facing} icon={Compass} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border p-4">
          <h3 className="mb-2 text-sm font-medium">Pricing</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold">S${unit.price.toLocaleString()}</span>
            <span className="text-sm text-muted-foreground">total</span>
          </div>
        </div>

        <div className="rounded-xl border p-4">
          <h3 className="mb-2 text-sm font-medium">Assignment</h3>
          {unit.buyerName && <p className="text-sm">Buyer: <span className="font-medium">{unit.buyerName}</span></p>}
          {unit.tenantName && <p className="text-sm">Tenant: <span className="font-medium">{unit.tenantName}</span></p>}
          {!unit.buyerName && !unit.tenantName && (
            <p className="text-sm text-muted-foreground">No current assignment</p>
          )}
        </div>
      </div>
    </div>
  )
}
