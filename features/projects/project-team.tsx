"use client"

import Link from "next/link"
import { useState } from "react"
import { RiAddLine, RiUserUnfollowLine } from "@remixicon/react"
import { Avatar } from "@/components/base/avatar/avatar"
import { Button } from "@/components/base/buttons/button"
import { Select, SelectItem } from "@/components/base/select/select"
import { toast } from "@/components/base/toast/toast"
import { useProjects, useWorkers } from "@/lib/store"
import { useAllocations } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { totalAllocation, workerAllocations } from "@/features/core-kit/allocation"
import { fmtMoney } from "@/features/core-kit/format"
import { Empty, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import { RiTeamLine } from "@remixicon/react"
import type { Project } from "@/types/projects"

export function ProjectTeam({ project }: { project: Project }) {
  const allow = useCan()
  const { items: workers } = useWorkers()
  const { items: projects } = useProjects()
  const { items: allocations } = useAllocations()
  const [pick, setPick] = useState<string | null>(null)

  const assigned = workers.filter((w) => project.workerIds.includes(w.id))
  const available = workers.filter((w) => !project.workerIds.includes(w.id) && w.status !== "inactive")

  const setIds = (ids: string[]) => useProjects.getState().update(project.id, { workerIds: ids })
  const assign = () => {
    if (!pick) return
    setIds([...project.workerIds, pick])
    toast(`${workers.find((w) => w.id === pick)?.name} assigned`, { status: "success" })
    setPick(null)
  }

  return (
    <SectionCard
      title="Assigned workers"
      description={`${assigned.length} on this project`}
      action={
        allow("projects", "edit") && available.length > 0 ? (
          <div className="flex items-center gap-2">
            <Select aria-label="Worker to assign" placeholder="Choose worker" selectedKey={pick} onSelectionChange={(k) => setPick(k == null ? null : String(k))}>
              {available.map((w) => (
                <SelectItem key={w.id} id={w.id}>{`${w.name} (${w.role})`}</SelectItem>
              ))}
            </Select>
            <Button size="small" leadingIcon={RiAddLine} disabled={!pick} onClick={assign}>Assign</Button>
          </div>
        ) : null
      }
    >
      {assigned.length === 0 ? (
        <Empty icon={RiTeamLine} title="No workers assigned" description="Assign workers from the directory." />
      ) : (
        <ul className="flex flex-col divide-y divide-border-button-default">
          {assigned.map((w) => {
            const rows = workerAllocations(w.id, projects, allocations)
            const mine = rows.find((r) => r.projectId === project.id)
            const total = totalAllocation(rows)
            return (
              <li key={w.id} className="flex items-center gap-3 py-3">
                <Avatar size="md" initials={w.avatarInitials} />
                <Link href={`/workers/${w.id}`} className="flex min-w-0 flex-1 flex-col outline-none focus-visible:underline">
                  <span className="truncate text-body-medium text-text-primary">{w.name}</span>
                  <span className="truncate text-caption-1-medium text-text-secondary">{w.role} - {fmtMoney(w.dailyWage)}/day</span>
                </Link>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-caption-1-medium text-text-secondary tabular-nums">{mine?.percent ?? 0}% here</span>
                  {total > 100 ? <Pill color="rose">Over-allocated {total}%</Pill> : null}
                </div>
                <RowActions
                  label={`Actions for ${w.name}`}
                  actions={[
                    {
                      label: "Remove from project",
                      icon: RiUserUnfollowLine,
                      danger: true,
                      hidden: !allow("projects", "edit"),
                      onSelect: () => {
                        const prev = project.workerIds
                        setIds(prev.filter((id) => id !== w.id))
                        toast(`${w.name} removed`, { status: "success", actions: [{ label: "Undo", onClick: () => setIds(prev) }] })
                      },
                    },
                  ]}
                />
              </li>
            )
          })}
        </ul>
      )}
    </SectionCard>
  )
}
