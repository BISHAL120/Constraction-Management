"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import { Star } from "lucide-react"
import type { MaterialVendor } from "@/types/materials"

interface VendorTableProps {
  vendors: MaterialVendor[]
}

export function VendorTable({ vendors }: VendorTableProps) {
  return (
    <DataTable
      columns={[
        { key: "name", label: "Vendor" },
        { key: "contact", label: "Contact" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "categories", label: "Categories", render: (v: MaterialVendor) => v.categories.join(", ") },
        { key: "rating", label: "Rating", render: (v: MaterialVendor) => (
          <div className="flex items-center gap-1">
            <Star className="size-3 fill-amber-500 text-amber-500" />
            <span>{v.rating}</span>
          </div>
        )},
        { key: "status", label: "Status", render: (v: MaterialVendor) => (
          <StatusBadge label={v.status} variant={v.status === "active" ? "success" : "neutral"} />
        )},
      ]}
      data={vendors}
      keyExtractor={(v) => v.id}
    />
  )
}
