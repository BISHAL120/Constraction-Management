"use client"

import Link from "next/link"
import { Star, Phone, Mail, Briefcase } from "lucide-react"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Vendor } from "@/types/vendors"

interface VendorCardProps {
  vendor: Vendor
}

export function VendorCard({ vendor }: VendorCardProps) {
  return (
    <Link
      href={`/vendors/${vendor.id}`}
      className="block rounded-xl border p-4 transition-colors hover:bg-accent/50"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium">{vendor.name}</h3>
          <p className="text-xs text-muted-foreground">{vendor.tradeType}</p>
        </div>
        <StatusBadge label={vendor.status} variant={vendor.status === "active" ? "success" : "neutral"} />
      </div>

      <div className="mt-3 flex items-center gap-1">
        <Star className="size-3 fill-amber-500 text-amber-500" />
        <span className="text-sm font-medium">{vendor.rating}</span>
        <span className="text-xs text-muted-foreground">· {vendor.projectsCompleted} projects</span>
      </div>

      <div className="mt-2 space-y-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-1"><Phone className="size-3" />{vendor.phone}</div>
        <div className="flex items-center gap-1"><Mail className="size-3" />{vendor.email}</div>
      </div>
    </Link>
  )
}
