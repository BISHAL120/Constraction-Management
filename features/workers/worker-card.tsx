"use client"

import Link from "next/link"
import { MapPin, Wrench, Star } from "lucide-react"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Worker } from "@/types/workers"

const statusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  available: "success",
  assigned: "info",
  "on-leave": "warning",
  inactive: "neutral",
}

interface WorkerCardProps {
  worker: Worker
}

export function WorkerCard({ worker }: WorkerCardProps) {
  return (
    <Link
      href={`/workers/${worker.id}`}
      className="block rounded-xl border p-4 transition-colors hover:bg-accent/50"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium">{worker.name}</h3>
          <p className="text-xs text-muted-foreground">{worker.role}</p>
        </div>
        <StatusBadge label={worker.status} variant={statusVariant[worker.status]} />
      </div>

      <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <MapPin className="size-3" />
          <span>{worker.currentSite}</span>
        </div>
        <div className="flex items-center gap-1">
          <Wrench className="size-3" />
          <span>{worker.skills.slice(0, 2).join(", ")}</span>
        </div>
        <div className="flex items-center gap-1">
          <Star className="size-3 text-amber-500" />
          <span>{worker.rating}/5 · {worker.experience} yrs exp</span>
        </div>
      </div>
    </Link>
  )
}
