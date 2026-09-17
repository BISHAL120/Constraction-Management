"use client"

import Link from "next/link"
import { MapPin, Construction, Users } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { SiteStatusBadge } from "./site-status-badge"
import type { Site } from "@/types/sites"

interface SiteCardProps {
  site: Site
}

export function SiteCard({ site }: SiteCardProps) {
  return (
    <Link
      href={`/sites/${site.id}`}
      className="block rounded-xl border p-4 transition-colors hover:bg-accent/50"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-medium">{site.name}</h3>
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" />
            <span>
              {site.city}, {site.state}
            </span>
          </div>
        </div>
        <SiteStatusBadge status={site.status} />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span>{site.progress}%</span>
        </div>
        <Progress value={site.progress} className="h-2" />
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <Construction className="size-3" />
          <span>{site.projectCount} projects</span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="size-3" />
          <span>{site.workerCount} workers</span>
        </div>
      </div>
    </Link>
  )
}
