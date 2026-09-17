"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { SearchInput } from "@/features/shared/search-input"
import { EmptyState } from "@/features/shared/empty-state"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { StatusBadge } from "@/features/shared/status-badge"
import { Users } from "lucide-react"
import type { Tenant } from "@/types/rentals"

const statusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  active: "success",
  expiring: "warning",
  terminated: "neutral",
}

interface TenantListProps {
  tenants: Tenant[]
}

export function TenantList({ tenants }: TenantListProps) {
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    if (!search) return tenants
    return tenants.filter((t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.unitName.toLowerCase().includes(search.toLowerCase())
    )
  }, [tenants, search])

  return (
    <div className="space-y-4">
      <SearchInput placeholder="Search tenants..." value={search} onChange={setSearch} />
      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No tenants found" />
      ) : (
        <div className="space-y-2">
          {filtered.map((tenant) => (
            <Link key={tenant.id} href={`/rentals/${tenant.id}`} className="flex items-center justify-between rounded-xl border p-3 transition-colors hover:bg-accent/50">
              <div className="flex items-center gap-3">
                <Avatar className="size-9">
                  <AvatarFallback>{tenant.avatarInitials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{tenant.name}</p>
                  <p className="text-xs text-muted-foreground">{tenant.unitName}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium">S${tenant.monthlyRent.toLocaleString()}/mo</p>
                  <p className="text-xs text-muted-foreground">{tenant.leaseEnd}</p>
                </div>
                <StatusBadge label={tenant.status} variant={statusVariant[tenant.status]} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
