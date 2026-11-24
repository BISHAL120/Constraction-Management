"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  RiAddLine, RiArchiveLine, RiCalendarLine, RiDeleteBin6Line, RiFileCopyLine, RiFlashlightLine,
  RiFolderLine, RiInboxUnarchiveLine, RiLayoutGridLine, RiListCheck, RiMapPinLine,
} from "@remixicon/react"
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control"
import { Switch } from "@/components/base/switch/switch"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useExpenses, useProjectTasks, useProjects, useSites } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { useArchive } from "@/features/core-kit/archive"
import { fmtCompact, fmtDate } from "@/features/core-kit/format"
import { projectProgress, projectSpent, utilisation } from "@/features/core-kit/metrics"
import { PROJECT_STATUSES, WORK_TYPES, projectStatusColor, workTypeColor } from "@/features/core-kit/status"
import { useListState } from "@/features/core-kit/use-list"
import {
  Card, Empty, FilterSelect, Kpi, KpiGrid, LinkBtn, ListSkeleton, ListToolbar, Page, PageTop, Pager, Pill, ProgressLine,
  RowActions, SimpleTable, SortSelect, tdClass, trClass, useMounted, type MenuAction,
} from "@/features/core-kit/ui"
import { ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"
import { useProjectActions } from "./project-actions"
import { QuickEditDialog } from "./project-quick-edit"

const SORTS = [
  { value: "name", label: "Name" },
  { value: "progress", label: "Progress" },
  { value: "budget", label: "Budget" },
  { value: "end", label: "End date" },
]

export function ProjectList() {
  const mounted = useMounted()
  const allow = useCan()
  const { items: projects } = useProjects()
  const { items: tasks } = useProjectTasks()
  const { items: expenses } = useExpenses()
  const { items: sites } = useSites()
  const archive = useArchive("project")
  const { duplicate } = useProjectActions()

  const [status, setStatus] = useState("all")
  const [workType, setWorkType] = useState("all")
  const [siteId, setSiteId] = useState("all")
  const [view, setView] = useState<"cards" | "table">("cards")
  const [showArchived, setShowArchived] = useState(false)
  const [quick, setQuick] = useState<Project | null>(null)
  const [deleting, setDeleting] = useState<Project | null>(null)

  const progress = useMemo(() => {
    const m = new Map<string, number>()
    projects.forEach((p) => m.set(p.id, projectProgress(p, tasks)))
    return m
  }, [projects, tasks])

  const filtered = useMemo(
    () =>
      projects.filter(
        (p) =>
          (showArchived || !archive.isArchived(p.id)) &&
          (status === "all" || p.status === status) &&
          (workType === "all" || p.workType === workType) &&
          (siteId === "all" || p.siteId === siteId),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projects, status, workType, siteId, showArchived, archive.ids],
  )

  const list = useListState(filtered, {
    searchText: (p) => `${p.name} ${p.siteName} ${p.teamName} ${p.workType} ${p.location}`,
    defaultSort: "name",
    pageSize: 9,
    sorters: {
      name: (a, b) => a.name.localeCompare(b.name),
      progress: (a, b) => (progress.get(b.id) ?? 0) - (progress.get(a.id) ?? 0),
      budget: (a, b) => b.budget - a.budget,
      end: (a, b) => a.expectedEndDate.localeCompare(b.expectedEndDate),
    },
  })

  const live = projects.filter((p) => !archive.isArchived(p.id))
  const inProgress = live.filter((p) => p.status === ProjectStatus.InProgress).length
  const totalBudget = live.reduce((s, p) => s + p.budget, 0)
  const totalSpent = live.reduce((s, p) => s + projectSpent(p, expenses), 0)

  const actionsFor = (p: Project): MenuAction[] => [
    { label: "Quick edit", icon: RiFlashlightLine, onSelect: () => setQuick(p), hidden: !allow("projects", "edit") },
    { label: "Duplicate as template", icon: RiFileCopyLine, onSelect: () => duplicate(p), hidden: !allow("projects", "create") },
    { label: archive.isArchived(p.id) ? "Restore" : "Archive", icon: archive.isArchived(p.id) ? RiInboxUnarchiveLine : RiArchiveLine, onSelect: () => archive.toggle(p.id, p.name), hidden: !allow("projects", "edit") },
    { label: "Delete", icon: RiDeleteBin6Line, danger: true, onSelect: () => setDeleting(p), hidden: !allow("projects", "delete") },
  ]

  return (
    <Page>
      <PageTop
        title="Projects"
        description="All projects with live progress and budget from tasks and expenses."
        actions={allow("projects", "create") ? <LinkBtn href="/projects/new" variant="primary" icon={RiAddLine}>New project</LinkBtn> : null}
      />
      {!mounted ? (
        <ListSkeleton />
      ) : (
        <>
          <KpiGrid>
            <Kpi label="Projects" value={live.length} icon={RiFolderLine} />
            <Kpi label="In progress" value={inProgress} icon={RiFlashlightLine} />
            <Kpi label="Total budget" value={fmtCompact(totalBudget)} icon={RiCalendarLine} />
            <Kpi label="Budget used" value={`${utilisation(totalSpent, totalBudget)}%`} hint={`${fmtCompact(totalSpent)} spent`} icon={RiListCheck} />
          </KpiGrid>

          <ListToolbar
            query={list.query}
            onQuery={list.setQuery}
            placeholder="Search projects"
            filters={
              <>
                <FilterSelect label="Status" value={status} onChange={setStatus} options={PROJECT_STATUSES.map((s) => ({ value: s, label: s }))} />
                <FilterSelect label="Type" value={workType} onChange={setWorkType} options={WORK_TYPES.map((s) => ({ value: s, label: s }))} />
                <FilterSelect label="Site" value={siteId} onChange={setSiteId} options={sites.map((s) => ({ value: s.id, label: s.name }))} />
              </>
            }
            sort={<SortSelect value={list.sortKey} onChange={list.setSortKey} options={SORTS} />}
            trailing={
              <>
                <Switch isSelected={showArchived} onChange={setShowArchived}>Archived</Switch>
                <SegmentedControl
                  aria-label="View"
                  className="hidden md:inline-flex"
                  selectedKeys={[view]}
                  onSelectionChange={(k) => setView(([...k][0] as "cards" | "table") ?? "cards")}
                >
                  <SegmentedControlItem id="cards" aria-label="Card view"><RiLayoutGridLine className="size-4" aria-hidden /></SegmentedControlItem>
                  <SegmentedControlItem id="table" aria-label="Table view"><RiListCheck className="size-4" aria-hidden /></SegmentedControlItem>
                </SegmentedControl>
              </>
            }
          />

          {list.pageItems.length === 0 ? (
            <Empty
              icon={RiFolderLine}
              title="No projects found"
              description="Adjust your search or filters, or create a project."
              action={allow("projects", "create") ? <LinkBtn href="/projects/new" variant="primary" icon={RiAddLine}>New project</LinkBtn> : undefined}
            />
          ) : (
            <>
              <div className={view === "table" ? "grid grid-cols-1 gap-3 md:hidden" : "grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-3"}>
                {list.pageItems.map((p) => {
                  const pr = progress.get(p.id) ?? 0
                  return (
                    <Card key={p.id} className="flex flex-col gap-3 p-4 transition-colors hover:bg-background-secondary-hover">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/projects/${p.id}`} className="flex min-w-0 flex-1 flex-col gap-1 outline-none focus-visible:underline">
                          <span className="truncate text-headline-medium text-text-primary">{p.name}</span>
                          <span className="flex items-center gap-1 text-body-regular text-text-secondary">
                            <RiMapPinLine className="size-4 shrink-0" aria-hidden />
                            <span className="truncate">{p.siteName || "No site"}</span>
                          </span>
                        </Link>
                        <RowActions label={`Actions for ${p.name}`} actions={actionsFor(p)} />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Pill color={projectStatusColor[p.status]}>{p.status}</Pill>
                        <Pill color={workTypeColor[p.workType]}>{p.workType}</Pill>
                        {archive.isArchived(p.id) ? <Pill>Archived</Pill> : null}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between text-caption-1-medium text-text-secondary"><span>Progress</span><span className="tabular-nums">{pr}%</span></div>
                        <ProgressLine value={pr} />
                      </div>
                      <div className="flex items-center justify-between text-caption-1-medium text-text-secondary">
                        <span>{p.teamName || "No team"}</span>
                        <span className="tabular-nums">{fmtCompact(projectSpent(p, expenses))} / {fmtCompact(p.budget)}</span>
                      </div>
                    </Card>
                  )
                })}
              </div>
              {view === "table" ? (
                <div className="hidden md:block">
                  <SimpleTable head={[{ label: "Project" }, { label: "Status" }, { label: "Progress", className: "w-40" }, { label: "Budget used" }, { label: "Ends" }, { label: "", className: "w-12" }]}>
                    {list.pageItems.map((p) => {
                      const pr = progress.get(p.id) ?? 0
                      return (
                        <tr key={p.id} className={trClass}>
                          <td className={tdClass}>
                            <Link href={`/projects/${p.id}`} className="flex flex-col outline-none focus-visible:underline">
                              <span className="text-body-medium">{p.name}</span>
                              <span className="text-caption-1-medium text-text-secondary">{p.siteName} - {p.workType}</span>
                            </Link>
                          </td>
                          <td className={tdClass}><Pill color={projectStatusColor[p.status]}>{p.status}</Pill></td>
                          <td className={tdClass}><div className="flex items-center gap-2"><ProgressLine value={pr} /><span className="text-caption-1-medium tabular-nums">{pr}%</span></div></td>
                          <td className={tdClass}>{fmtCompact(projectSpent(p, expenses))} / {fmtCompact(p.budget)}</td>
                          <td className={tdClass}>{fmtDate(p.expectedEndDate)}</td>
                          <td className={tdClass}><RowActions label={`Actions for ${p.name}`} actions={actionsFor(p)} /></td>
                        </tr>
                      )
                    })}
                  </SimpleTable>
                </div>
              ) : null}
            </>
          )}
          <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
        </>
      )}
      <QuickEditDialog project={quick} onOpenChange={(o) => !o && setQuick(null)} />
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={deleting ? `project ${deleting.name}` : "project"}
        onConfirm={() => {
          if (deleting) removeWithUndo(useProjects, deleting.id, "Project")
          setDeleting(null)
        }}
      />
    </Page>
  )
}
