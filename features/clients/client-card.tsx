"use client"

import Link from "next/link"
import { Building2, Mail, Phone, Briefcase } from "lucide-react"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Client } from "@/types/clients"

const statusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  active: "success",
  inactive: "neutral",
  lead: "info",
}

interface ClientCardProps {
  client: Client
}

export function ClientCard({ client }: ClientCardProps) {
  return (
    <Link
      href={`/clients/${client.id}`}
      className="flex items-center gap-4 rounded-xl border p-4 transition-colors hover:bg-accent/50"
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
        <span className="text-sm font-bold text-primary">{client.avatarInitials}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold">{client.name}</h4>
          <StatusBadge label={client.status} variant={statusVariant[client.status]} />
        </div>
        <p className="text-sm text-muted-foreground">{client.companyName}</p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Mail className="size-3" />{client.email}</span>
          <span className="flex items-center gap-1"><Phone className="size-3" />{client.phone}</span>
          <span className="flex items-center gap-1"><Briefcase className="size-3" />{client.totalProjects} projects</span>
        </div>
      </div>
      <Building2 className="size-5 shrink-0 text-muted-foreground" />
    </Link>
  )
}
