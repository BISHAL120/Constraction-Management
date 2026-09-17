"use client"

import { Star, Phone, Mail, Briefcase, Award } from "lucide-react"
import { StatCard } from "@/features/shared/stat-card"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Vendor } from "@/types/vendors"

interface VendorDetailProps {
  vendor: Vendor
}

export function VendorDetail({ vendor }: VendorDetailProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-semibold">{vendor.name}</h1>
            <StatusBadge label={vendor.status} variant={vendor.status === "active" ? "success" : "neutral"} />
          </div>
          <p className="text-sm text-muted-foreground">{vendor.tradeType}</p>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1"><Phone className="size-3" />{vendor.phone}</div>
            <div className="flex items-center gap-1"><Mail className="size-3" />{vendor.email}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Rating" value={`${vendor.rating}/5`} icon={Star} />
        <StatCard title="Contact" value={vendor.contactPerson} icon={Phone} />
        <StatCard title="Projects Completed" value={vendor.projectsCompleted} icon={Award} />
        <StatCard title="Total Contracts" value={vendor.totalContracts} icon={Briefcase} />
      </div>
    </div>
  )
}
