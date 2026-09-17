"use client"

import { CheckCircle2, Circle, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Milestone } from "@/types/projects"

const milestoneIcons = {
  completed: CheckCircle2,
  "in-progress": Clock,
  pending: Circle,
}

const milestoneColors = {
  completed: "text-emerald-500",
  "in-progress": "text-amber-500",
  pending: "text-muted-foreground",
}

interface ProjectTimelineProps {
  milestones: Milestone[]
}

export function ProjectTimeline({ milestones }: ProjectTimelineProps) {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="mb-4 text-sm font-medium">Milestones & Timeline</h3>
      <div className="space-y-0">
        {milestones.map((milestone, index) => {
          const Icon = milestoneIcons[milestone.status]
          const isLast = index === milestones.length - 1
          return (
            <div key={milestone.id} className="relative flex gap-4 pb-1">
              {!isLast && (
                <div className="absolute left-[11px] top-6 h-full w-px bg-border" />
              )}
              <div className="flex flex-col items-center">
                <Icon className={cn("size-5", milestoneColors[milestone.status])} />
              </div>
              <div className={cn("flex-1 pb-4", isLast && "pb-0")}>
                <p className="text-sm font-medium">{milestone.name}</p>
                <p className="text-xs text-muted-foreground">Due: {milestone.dueDate}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
