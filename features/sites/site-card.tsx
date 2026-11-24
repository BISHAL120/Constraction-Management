"use client"

import Link from "next/link"
import { RiArchiveLine, RiDeleteBin6Line, RiEditLine, RiMapPinLine, RiTeamLine, RiFolderLine, RiInboxUnarchiveLine } from "@remixicon/react"
import { Card, Pill, ProgressLine, RowActions } from "@/features/core-kit/ui"
import { fmtCompact } from "@/features/core-kit/format"
import type { SiteRollup } from "@/features/core-kit/metrics"
import { siteStatusColor } from "@/features/core-kit/status"
import type { Site } from "@/types/sites"

export interface SiteCardProps {
  site: Site
  rollup: SiteRollup
  archived: boolean
  canEdit: boolean
  canDelete: boolean
  onEdit: () => void
  onArchive: () => void
  onDelete: () => void
}

export function SiteCard({ site, rollup, archived, canEdit, canDelete, onEdit, onArchive, onDelete }: SiteCardProps) {
  return (
    <Card className="flex flex-col gap-3 p-4 transition-colors hover:bg-background-secondary-hover">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/sites/${site.id}`} className="flex min-w-0 flex-1 flex-col gap-1 outline-none focus-visible:underline">
          <span className="truncate text-headline-medium text-text-primary">{site.name}</span>
          <span className="flex items-center gap-1 text-body-regular text-text-secondary">
            <RiMapPinLine className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{site.city}, {site.state}</span>
          </span>
        </Link>
        <RowActions
          label={`Actions for ${site.name}`}
          actions={[
            { label: "Edit", icon: RiEditLine, onSelect: onEdit, hidden: !canEdit },
            { label: archived ? "Restore" : "Archive", icon: archived ? RiInboxUnarchiveLine : RiArchiveLine, onSelect: onArchive, hidden: !canEdit },
            { label: "Delete", icon: RiDeleteBin6Line, onSelect: onDelete, hidden: !canDelete, danger: true },
          ]}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Pill color={siteStatusColor[site.status]}>{site.status}</Pill>
        {archived ? <Pill>Archived</Pill> : null}
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-caption-1-medium text-text-secondary">
          <span>Progress</span>
          <span className="tabular-nums">{rollup.progress}%</span>
        </div>
        <ProgressLine value={rollup.progress} />
      </div>
      <div className="grid grid-cols-3 gap-2 text-caption-1-medium text-text-secondary">
        <span className="flex items-center gap-1"><RiFolderLine className="size-4" aria-hidden />{rollup.projectCount} projects</span>
        <span className="flex items-center gap-1"><RiTeamLine className="size-4" aria-hidden />{rollup.workerCount} workers</span>
        <span className="text-end tabular-nums">{fmtCompact(rollup.spent)} / {fmtCompact(rollup.budget)}</span>
      </div>
    </Card>
  )
}
