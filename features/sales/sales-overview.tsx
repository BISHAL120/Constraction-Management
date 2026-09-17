"use client"

import { DollarSign, Handshake, FileCheck, XCircle } from "lucide-react"
import { StatCard } from "@/features/shared/stat-card"
import type { Booking } from "@/types/sales"

interface SalesOverviewProps {
  bookings: Booking[]
}

export function SalesOverview({ bookings }: SalesOverviewProps) {
  const active = bookings.filter((b) => b.status === "active")
  const completed = bookings.filter((b) => b.status === "completed")
  const totalValue = bookings.reduce((s, b) => s + b.totalPrice, 0)
  const collected = bookings.filter((b) => b.status !== "cancelled").reduce((s, b) => s + b.downPayment, 0)

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard title="Active Bookings" value={active.length} icon={Handshake} />
      <StatCard title="Completed" value={completed.length} icon={FileCheck} />
      <StatCard title="Total Value" value={`S$${(totalValue / 1000000).toFixed(1)}M`} icon={DollarSign} />
      <StatCard title="Down Payments" value={`S$${(collected / 1000).toFixed(0)}k`} icon={Handshake} />
    </div>
  )
}
