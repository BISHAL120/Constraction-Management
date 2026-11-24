"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { RiAddLine, RiArchiveLine, RiDeleteBin6Line, RiEditLine, RiInboxUnarchiveLine, RiStarFill, RiTeamLine, RiUserLine } from "@remixicon/react"
import { Avatar } from "@/components/base/avatar/avatar"
import { Button } from "@/components/base/buttons/button"
import { Switch } from "@/components/base/switch/switch"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useTeams, useWorkers } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { useArchive } from "@/features/core-kit/archive"
import { fmtMoney } from "@/features/core-kit/format"
import { workerStatusColor } from "@/features/core-kit/people"
import { useListState } from "@/features/core-kit/use-list"
import {
  Card, Empty, FilterSelect, Kpi, KpiGrid, ListSkeleton, ListToolbar, Pager, Pill, RowActions, SimpleTable, SortSelect, tdClass,
  trClass, useMounted,
} from "@/features/core-kit/ui"
import { WorkerRole } from "@/types"
import type { Worker } from "@/types/workers"
import { WorkerFormDialog } from "./worker-form"

const SORTS = [
  { value: "name", label: "Name" },
  { value: "rating", label: "Rating" },
  { value: "wage", label: "Daily wage" },
  { value: "experience", label: "Experience" },
]

export function WorkerDirectory() {
  const mounted = useMounted()
  const allow = useCan()
  const { items: workers } = useWorkers()
  const { items: teams } = useTeams()
  const archive = useArchive("worker")
  const [role, setRole] = useState("all")
  const [status, setStatus] = useState("all")
  const [team, setTeam] = useState("all")
  const [showArchived, setShowArchived] = useState(false)
  const [editing, setEditing] = useState<Worker | undefined>()
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<Worker | null>(null)

  const filtered = useMemo(
    () =>
      workers.filter(
        (w) =>
          (showArchived || !archive.isArchived(w.id)) &&
          (role === "all" || w.role === role) &&
          (status === "all" || w.status === status) &&
          (team === "all" || w.teamId === team),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [workers, role, status, team, showArchived, archive.ids],
  )
  const list = useListState(filtered, {
    searchText: (w) => `${w.name} ${w.role} ${w.skills.join(" ")} ${w.teamName} ${w.currentProject}`,
    defaultSort: "name",
    pageSize: 10,
    sorters: {
      name: (a, b) => a.name.localeCompare(b.name),
      rating: (a, b) => b.rating - a.rating,
      wage: (a, b) => b.dailyWage - a.dailyWage,
      experience: (a, b) => b.experience - a.experience,
    },
  })

  const live = workers.filter((w) => !archive.isArchived(w.id))
  const payroll = live.reduce((s, w) => s + w.dailyWage, 0)

  const openNew = () => {
    setEditing(undefined)
    setFormOpen(true)
  }
  const actions = (w: Worker) => [
    { label: "Edit", icon: RiEditLine, hidden: !allow("workers", "edit"), onSelect: () => { setEditing(w); setFormOpen(true) } },
    { label: archive.isArchived(w.id) ? "Restore" : "Archive", icon: archive.isArchived(w.id) ? RiInboxUnarchiveLine : RiArchiveLine, hidden: !allow("workers", "edit"), onSelect: () => archive.toggle(w.id, w.name) },
    { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: !allow("workers", "delete"), onSelect: () => setDeleting(w) },
  ]

  if (!mounted) return <ListSkeleton />

  return (
    <div className="flex flex-col gap-4">
      <KpiGrid>
        <Kpi label="Workers" value={live.length} icon={RiUserLine} />
        <Kpi label="Assigned" value={live.filter((w) => w.status === "assigned").length} icon={RiTeamLine} />
        <Kpi label="Available" value={live.filter((w) => w.status === "available").length} icon={RiUserLine} />
        <Kpi label="Daily wage bill" value={fmtMoney(payroll)} hint="If everyone works a day" />
      </KpiGrid>
      <ListToolbar
        query={list.query}
        onQuery={list.setQuery}
        placeholder="Search workers or skills"
        filters={
          <>
            <FilterSelect label="Role" value={role} onChange={setRole} options={Object.values(WorkerRole).map((r) => ({ value: r, label: r }))} />
            <FilterSelect label="Status" value={status} onChange={setStatus} options={["available", "assigned", "on-leave", "inactive"].map((s) => ({ value: s, label: s }))} />
            <FilterSelect label="Team" value={team} onChange={setTeam} options={teams.map((t) => ({ value: t.id, label: t.name }))} />
          </>
        }
        sort={<SortSelect value={list.sortKey} onChange={list.setSortKey} options={SORTS} />}
        trailing={
          <>
            <Switch isSelected={showArchived} onChange={setShowArchived}>Archived</Switch>
            {allow("workers", "create") ? <Button leadingIcon={RiAddLine} onClick={openNew}>New worker</Button> : null}
          </>
        }
      />
      {list.pageItems.length === 0 ? (
        <Empty icon={RiUserLine} title="No workers found" description="Adjust the search or filters, or add a worker." action={allow("workers", "create") ? <Button leadingIcon={RiAddLine} onClick={openNew}>New worker</Button> : undefined} />
      ) : (
        <>
          <div className="hidden md:block">
            <SimpleTable head={[{ label: "Worker" }, { label: "Role" }, { label: "Team / project" }, { label: "Status" }, { label: "Rating" }, { label: "Daily wage" }, { label: "", className: "w-12" }]}>
              {list.pageItems.map((w) => (
                <tr key={w.id} className={trClass}>
                  <td className={tdClass}>
                    <Link href={`/workers/${w.id}`} className="flex items-center gap-3 outline-none focus-visible:underline">
                      <Avatar size="md" initials={w.avatarInitials} />
                      <span className="flex flex-col"><span className="text-body-medium">{w.name}</span><span className="text-caption-1-medium text-text-secondary">{w.email}</span></span>
                    </Link>
                  </td>
                  <td className={tdClass}>{w.role}</td>
                  <td className={tdClass}><span className="block">{w.teamName || "No team"}</span><span className="block text-caption-1-medium text-text-secondary">{w.currentProject || "Unassigned"}</span></td>
                  <td className={tdClass}><Pill color={workerStatusColor[w.status]}>{w.status}</Pill>{archive.isArchived(w.id) ? <> <Pill>Archived</Pill></> : null}</td>
                  <td className={tdClass}><span className="flex items-center gap-1 tabular-nums"><RiStarFill className="size-4 text-chart-8" aria-hidden />{w.rating.toFixed(1)}</span></td>
                  <td className={tdClass}>{fmtMoney(w.dailyWage)}</td>
                  <td className={tdClass}><RowActions label={`Actions for ${w.name}`} actions={actions(w)} /></td>
                </tr>
              ))}
            </SimpleTable>
          </div>
          <div className="flex flex-col gap-3 md:hidden">
            {list.pageItems.map((w) => (
              <Card key={w.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-start gap-3">
                  <Avatar size="lg" initials={w.avatarInitials} />
                  <Link href={`/workers/${w.id}`} className="flex min-w-0 flex-1 flex-col outline-none focus-visible:underline">
                    <span className="truncate text-headline-medium text-text-primary">{w.name}</span>
                    <span className="text-caption-1-medium text-text-secondary">{w.role} - {w.teamName || "No team"}</span>
                  </Link>
                  <RowActions label={`Actions for ${w.name}`} actions={actions(w)} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Pill color={workerStatusColor[w.status]}>{w.status}</Pill>
                  <span className="flex items-center gap-1 text-caption-1-medium text-text-secondary"><RiStarFill className="size-3.5 text-chart-8" aria-hidden />{w.rating.toFixed(1)}</span>
                  <span className="ms-auto text-caption-1-medium text-text-secondary">{fmtMoney(w.dailyWage)}/day</span>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
      <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
      <WorkerFormDialog isOpen={formOpen} onOpenChange={setFormOpen} worker={editing} />
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={deleting ? `worker ${deleting.name}` : "worker"}
        onConfirm={() => {
          if (deleting) removeWithUndo(useWorkers, deleting.id, "Worker")
          setDeleting(null)
        }}
      />
    </div>
  )
}
