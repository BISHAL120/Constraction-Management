"use client"

import { Users, Home, DollarSign, AlertTriangle } from "lucide-react"
import { StatCard } from "@/features/shared/stat-card"
import type { Tenant, RentPayment } from "@/types/rentals"
import { PaymentStatus as PS } from "@/types"

interface RentalOverviewProps {
  tenants: Tenant[]
  payments: RentPayment[]
}

export function RentalOverview({ tenants, payments }: RentalOverviewProps) {
  const activeTenants = tenants.filter((t) => t.status === "active").length
  const monthlyRevenue = tenants.filter((t) => t.status === "active").reduce((s, t) => s + t.monthlyRent, 0)
  const overduePayments = payments.filter((p) => p.status === PS.Overdue || p.status === PS.Pending).length

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard title="Total Tenants" value={tenants.length} icon={Users} />
      <StatCard title="Active Tenants" value={activeTenants} icon={Home} />
      <StatCard title="Monthly Revenue" value={`S$${monthlyRevenue.toLocaleString()}`} icon={DollarSign} />
      <StatCard title="Pending/Overdue" value={overduePayments} icon={AlertTriangle} trend={{ value: overduePayments, positive: false }} />
    </div>
  )
}
