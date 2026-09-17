"use client"

import { Package, AlertTriangle, Truck, DollarSign } from "lucide-react"
import { StatCard } from "@/features/shared/stat-card"
import type { Material, MaterialVendor, PurchaseOrder } from "@/types/materials"

interface MaterialDashboardProps {
  materials: Material[]
  vendors: MaterialVendor[]
  orders: PurchaseOrder[]
}

export function MaterialDashboard({ materials, vendors, orders }: MaterialDashboardProps) {
  const lowStock = materials.filter((m) => m.stock <= m.minStock).length
  const totalValue = materials.reduce((sum, m) => sum + m.stock * m.unitPrice, 0)

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard title="Total Items" value={materials.length} icon={Package} />
      <StatCard title="Low Stock Items" value={lowStock} icon={AlertTriangle} trend={{ value: lowStock, positive: false }} />
      <StatCard title="Active Vendors" value={vendors.filter((v) => v.status === "active").length} icon={Truck} />
      <StatCard title="Inventory Value" value={`S$${(totalValue / 1000).toFixed(0)}k`} icon={DollarSign} />
    </div>
  )
}
