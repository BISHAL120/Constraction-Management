"use client"

import Link from "next/link"
import { Users, Building2, Star, Briefcase } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { StatusBadge } from "@/features/shared/status-badge"
import { WorkTypeBadge } from "@/features/projects/work-type-badge"
import type { Team } from "@/types/team"

const statusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  active: "success",
  idle: "neutral",
  completed: "info",
}

interface TeamCardProps {
  team: Team
}

export function TeamCard({ team }: TeamCardProps) {
  return (
    <Link
      href={`/team/${team.id}`}
      className="block rounded-xl border p-4 transition-colors hover:bg-accent/50"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium">{team.name}</h3>
          <p className="text-xs text-muted-foreground">{team.siteName}</p>
        </div>
        <div className="flex items-center gap-2">
          <WorkTypeBadge workType={team.workType} />
          <StatusBadge label={team.status} variant={statusVariant[team.status]} />
        </div>
      </div>

      <div className="mt-3 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{team.leadName}</span> — Team Lead
      </div>

      <div className="mt-3 flex items-center gap-2">
        {team.members.slice(0, 4).map((member) => (
          <Avatar key={member.id} className="size-7">
            <AvatarFallback className="text-[10px]">{member.avatarInitials}</AvatarFallback>
          </Avatar>
        ))}
        {team.memberCount > 4 && (
          <span className="text-xs text-muted-foreground">+{team.memberCount - 4} more</span>
        )}
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <Users className="size-3" />
          <span>{team.memberCount}</span>
        </div>
        <div className="flex items-center gap-1">
          <Briefcase className="size-3" />
          <span>{team.completedProjects} done</span>
        </div>
        <div className="flex items-center gap-1">
          <Star className="size-3 fill-amber-500 text-amber-500" />
          <span>{team.avgPerformance}</span>
        </div>
      </div>
    </Link>
  )
}
