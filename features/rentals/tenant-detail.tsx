"use client"

import { Phone, Mail, CalendarDays, DollarSign } from "lucide-react"
import { StatCard } from "@/features/shared/stat-card"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Tenant } from "@/types/rentals"

const statusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  active: "success",
  expiring: "warning",
  terminated: "neutral",
}

interface TenantDetailProps {
  tenant: Tenant
}

export function TenantDetail({ tenant }: TenantDetailProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-semibold">{tenant.name}</h1>
            <StatusBadge label={tenant.status} variant={statusVariant[tenant.status]} />
          </div>
          <p className="text-sm text-muted-foreground">{tenant.unitName} · {tenant.siteName}</p>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1"><Phone className="size-3" />{tenant.phone}</div>
            <div className="flex items-center gap-1"><Mail className="size-3" />{tenant.email}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Monthly Rent" value={`S$${tenant.monthlyRent.toLocaleString()}`} icon={DollarSign} />
        <StatCard title="Security Deposit" value={`S$${tenant.securityDeposit.toLocaleString()}`} icon={DollarSign} />
        <StatCard title="Lease Start" value={tenant.leaseStart} icon={CalendarDays} />
        <StatCard title="Lease End" value={tenant.leaseEnd} icon={CalendarDays} />
      </div>
    </div>
  )
}
