"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { RiAddLine, RiArchiveLine, RiDeleteBin6Line, RiEditLine, RiFolderLine, RiInboxUnarchiveLine, RiStarFill, RiTeamLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Switch } from "@/components/base/switch/switch"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useTeams } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { useArchive } from "@/features/core-kit/archive"
import { WORK_TYPES, workTypeColor } from "@/features/core-kit/status"
import { useListState } from "@/features/core-kit/use-list"
import {
  Card, Empty, FilterSelect, Kpi, KpiGrid, ListSkeleton, ListToolbar, Page, PageTop, Pager, Pill, RowActions, SortSelect, useMounted,
} from "@/features/core-kit/ui"
import type { Team } from "@/types/team"
import { TeamFormDialog } from "./team-form"

const SORTS = [
  { value: "name", label: "Name" },
  { value: "members", label: "Members" },
  { value: "performance", label: "Performance" },
]
const STATUS_COLOR = { active: "lime", idle: "yellow", completed: "neutral" } as const

export function TeamList() {
  const mounted = useMounted()
  const allow = useCan()
  const { items: teams } = useTeams()
  const archive = useArchive("team")
  const [status, setStatus] = useState("all")
  const [workType, setWorkType] = useState("all")
  const [showArchived, setShowArchived] = useState(false)
  const [editing, setEditing] = useState<Team | undefined>()
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<Team | null>(null)

  const filtered = useMemo(
    () =>
      teams.filter(
        (t) =>
          (showArchived || !archive.isArchived(t.id)) &&
          (status === "all" || t.status === status) &&
          (workType === "all" || t.workType === workType),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [teams, status, workType, showArchived, archive.ids],
  )
  const list = useListState(filtered, {
    searchText: (t) => `${t.name} ${t.leadName} ${t.specialty} ${t.skills.join(" ")} ${t.projectName}`,
    defaultSort: "name",
    pageSize: 9,
    sorters: {
      name: (a, b) => a.name.localeCompare(b.name),
      members: (a, b) => b.members.length - a.members.length,
      performance: (a, b) => b.avgPerformance - a.avgPerformance,
    },
  })
  const live = teams.filter((t) => !archive.isArchived(t.id))
  const openNew = () => {
    setEditing(undefined)
    setFormOpen(true)
  }

  return (
    <Page>
      <PageTop
        title="Teams"
        description="Crews, their members and current assignments."
        actions={allow("team", "create") ? <Button leadingIcon={RiAddLine} onClick={openNew}>New team</Button> : null}
      />
      {!mounted ? (
        <ListSkeleton rows={4} />
      ) : (
        <>
          <KpiGrid>
            <Kpi label="Teams" value={live.length} icon={RiTeamLine} />
            <Kpi label="Active" value={live.filter((t) => t.status === "active").length} />
            <Kpi label="Members" value={live.reduce((s, t) => s + t.members.length, 0)} />
            <Kpi label="Avg performance" value={live.length ? (live.reduce((s, t) => s + t.avgPerformance, 0) / live.length).toFixed(1) : "-"} icon={RiStarFill} />
          </KpiGrid>
          <ListToolbar
            query={list.query}
            onQuery={list.setQuery}
            placeholder="Search teams"
            filters={
              <>
                <FilterSelect label="Status" value={status} onChange={setStatus} options={["active", "idle", "completed"].map((s) => ({ value: s, label: s }))} />
                <FilterSelect label="Type" value={workType} onChange={setWorkType} options={WORK_TYPES.map((s) => ({ value: s, label: s }))} />
              </>
            }
            sort={<SortSelect value={list.sortKey} onChange={list.setSortKey} options={SORTS} />}
            trailing={<Switch isSelected={showArchived} onChange={setShowArchived}>Archived</Switch>}
          />
          {list.pageItems.length === 0 ? (
            <Empty icon={RiTeamLine} title="No teams found" description="Adjust the filters or create a team." action={allow("team", "create") ? <Button leadingIcon={RiAddLine} onClick={openNew}>New team</Button> : undefined} />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-3">
              {list.pageItems.map((t) => (
                <Card key={t.id} className="flex flex-col gap-3 p-4 transition-colors hover:bg-background-secondary-hover">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/team/${t.id}`} className="flex min-w-0 flex-1 flex-col gap-1 outline-none focus-visible:underline">
                      <span className="truncate text-headline-medium text-text-primary">{t.name}</span>
                      <span className="truncate text-body-regular text-text-secondary">Lead: {t.leadName || "Not set"}</span>
                    </Link>
                    <RowActions
                      label={`Actions for ${t.name}`}
                      actions={[
                        { label: "Edit", icon: RiEditLine, hidden: !allow("team", "edit"), onSelect: () => { setEditing(t); setFormOpen(true) } },
                        { label: archive.isArchived(t.id) ? "Restore" : "Archive", icon: archive.isArchived(t.id) ? RiInboxUnarchiveLine : RiArchiveLine, hidden: !allow("team", "edit"), onSelect: () => archive.toggle(t.id, t.name) },
                        { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: !allow("team", "delete"), onSelect: () => setDeleting(t) },
                      ]}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Pill color={STATUS_COLOR[t.status]}>{t.status}</Pill>
                    <Pill color={workTypeColor[t.workType]}>{t.workType}</Pill>
                    {archive.isArchived(t.id) ? <Pill>Archived</Pill> : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption-1-medium text-text-secondary">
                    <span className="flex items-center gap-1"><RiTeamLine className="size-4" aria-hidden />{t.members.length} members</span>
                    <span className="flex items-center gap-1"><RiStarFill className="size-4 text-chart-8" aria-hidden />{t.avgPerformance.toFixed(1)}</span>
                    <span className="flex min-w-0 items-center gap-1"><RiFolderLine className="size-4 shrink-0" aria-hidden /><span className="truncate">{t.projectName || "No project"}</span></span>
                  </div>
                </Card>
              ))}
            </div>
          )}
          <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
        </>
      )}
      <TeamFormDialog isOpen={formOpen} onOpenChange={setFormOpen} team={editing} />
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={deleting ? `team ${deleting.name}` : "team"}
        onConfirm={() => {
          if (deleting) removeWithUndo(useTeams, deleting.id, "Team")
          setDeleting(null)
        }}
      />
    </Page>
  )
}
