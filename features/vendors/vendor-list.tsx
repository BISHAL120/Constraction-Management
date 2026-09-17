"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { SearchInput } from "@/features/shared/search-input"
import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import { Star } from "lucide-react"
import type { Vendor } from "@/types/vendors"

interface VendorListProps {
  vendors: Vendor[]
}

export function VendorList({ vendors }: VendorListProps) {
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    if (!search) return vendors
    return vendors.filter((v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.tradeType.toLowerCase().includes(search.toLowerCase())
    )
  }, [vendors, search])

  return (
    <div className="space-y-4">
      <SearchInput placeholder="Search vendors..." value={search} onChange={setSearch} />
      <DataTable
        columns={[
          { key: "name", label: "Vendor", render: (v: Vendor) => (
            <Link href={`/vendors/${v.id}`} className="font-medium hover:underline">{v.name}</Link>
          )},
          { key: "contactPerson", label: "Contact" },
          { key: "phone", label: "Phone" },
          { key: "tradeType", label: "Trade Type" },
          { key: "rating", label: "Rating", render: (v: Vendor) => (
            <div className="flex items-center gap-1"><Star className="size-3 fill-amber-500 text-amber-500" />{v.rating}</div>
          )},
          { key: "projectsCompleted", label: "Projects" },
          { key: "status", label: "Status", render: (v: Vendor) => (
            <StatusBadge label={v.status} variant={v.status === "active" ? "success" : "neutral"} />
          )},
        ]}
        data={filtered}
        keyExtractor={(v) => v.id}
      />
    </div>
  )
}
