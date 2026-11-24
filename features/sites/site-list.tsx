"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiBuilding2Line, RiMoneyDollarCircleLine, RiPulseLine, RiRulerLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Switch } from "@/components/base/switch/switch"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useExpenses, useProjectTasks, useProjects, useSites } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { useArchive } from "@/features/core-kit/archive"
import { fmtCompact } from "@/features/core-kit/format"
import { siteRollup, type SiteRollup } from "@/features/core-kit/metrics"
import { SITE_STATUSES } from "@/features/core-kit/status"
import { useListState } from "@/features/core-kit/use-list"
import {
  Empty, FilterSelect, Kpi, KpiGrid, ListSkeleton, ListToolbar, Pager, Page, PageTop, SortSelect, useMounted,
} from "@/features/core-kit/ui"
import type { Site } from "@/types/sites"
import { SiteCard } from "./site-card"
import { SiteFormDialog } from "./site-form"

const SORTS = [
  { value: "name", label: "Name" },
  { value: "progress", label: "Progress" },
  { value: "budget", label: "Budget" },
  { value: "end", label: "End date" },
]

export function SiteList() {
  const mounted = useMounted()
  const allow = useCan()
  const { items: sites } = useSites()
  const { items: projects } = useProjects()
  const { items: tasks } = useProjectTasks()
  const { items: expenses } = useExpenses()
  const archive = useArchive("site")

  const [status, setStatus] = useState("all")
  const [city, setCity] = useState("all")
  const [showArchived, setShowArchived] = useState(false)
  const [editing, setEditing] = useState<Site | undefined>()
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<Site | null>(null)

  const rollups = useMemo(() => {
    const m = new Map<string, SiteRollup>()
    sites.forEach((s) => m.set(s.id, siteRollup(s, projects, tasks, expenses)))
    return m
  }, [sites, projects, tasks, expenses])

  const cities = useMemo(() => [...new Set(sites.map((s) => s.city))].sort(), [sites])

  const filtered = useMemo(
    () =>
      sites.filter(
        (s) =>
          (showArchived || !archive.isArchived(s.id)) &&
          (status === "all" || s.status === status) &&
          (city === "all" || s.city === city),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sites, status, city, showArchived, archive.ids],
  )

  const list = useListState(filtered, {
    searchText: (s) => `${s.name} ${s.city} ${s.address} ${s.state}`,
    defaultSort: "name",
    pageSize: 9,
    sorters: {
      name: (a, b) => a.name.localeCompare(b.name),
      progress: (a, b) => (rollups.get(b.id)?.progress ?? 0) - (rollups.get(a.id)?.progress ?? 0),
      budget: (a, b) => b.budget - a.budget,
      end: (a, b) => a.estimatedEndDate.localeCompare(b.estimatedEndDate),
    },
  })

  const active = sites.filter((s) => !archive.isArchived(s.id))
  const avg = active.length ? Math.round(active.reduce((s, x) => s + (rollups.get(x.id)?.progress ?? 0), 0) / active.length) : 0
  const totalBudget = active.reduce((s, x) => s + (rollups.get(x.id)?.budget ?? 0), 0)

  const openNew = () => {
    setEditing(undefined)
    setFormOpen(true)
  }

  return (
    <Page>
      <PageTop
        title="Sites"
        description="Construction sites, their progress and daily activity."
        actions={
          allow("sites", "create") ? (
            <Button leadingIcon={RiAddLine} onClick={openNew}>
              New site
            </Button>
          ) : null
        }
      />
      {!mounted ? (
        <ListSkeleton rows={4} />
      ) : (
        <>
          <KpiGrid>
            <Kpi label="Active sites" value={active.length} icon={RiBuilding2Line} />
            <Kpi label="Under construction" value={active.filter((s) => s.status === "Under Construction").length} icon={RiPulseLine} />
            <Kpi label="Average progress" value={`${avg}%`} icon={RiRulerLine} />
            <Kpi label="Total budget" value={fmtCompact(totalBudget)} icon={RiMoneyDollarCircleLine} />
          </KpiGrid>

          <ListToolbar
            query={list.query}
            onQuery={list.setQuery}
            placeholder="Search sites"
            filters={
              <>
                <FilterSelect label="Status" value={status} onChange={setStatus} options={SITE_STATUSES.map((s) => ({ value: s, label: s }))} />
                <FilterSelect label="City" value={city} onChange={setCity} options={cities.map((c) => ({ value: c, label: c }))} />
              </>
            }
            sort={<SortSelect value={list.sortKey} onChange={list.setSortKey} options={SORTS} />}
            trailing={
              <Switch isSelected={showArchived} onChange={setShowArchived}>
                Show archived
              </Switch>
            }
          />

          {list.pageItems.length === 0 ? (
            <Empty
              icon={RiBuilding2Line}
              title="No sites found"
              description="Try a different search or filter, or create a new site."
              action={allow("sites", "create") ? <Button leadingIcon={RiAddLine} onClick={openNew}>New site</Button> : undefined}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-3">
              {list.pageItems.map((site) => (
                <SiteCard
                  key={site.id}
                  site={site}
                  rollup={rollups.get(site.id)!}
                  archived={archive.isArchived(site.id)}
                  canEdit={allow("sites", "edit")}
                  canDelete={allow("sites", "delete")}
                  onEdit={() => {
                    setEditing(site)
                    setFormOpen(true)
                  }}
                  onArchive={() => archive.toggle(site.id, site.name)}
                  onDelete={() => setDeleting(site)}
                />
              ))}
            </div>
          )}
          <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
        </>
      )}

      <SiteFormDialog isOpen={formOpen} onOpenChange={setFormOpen} site={editing} />
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={deleting ? `site ${deleting.name}` : "site"}
        onConfirm={() => {
          if (deleting) removeWithUndo(useSites, deleting.id, "Site")
          setDeleting(null)
        }}
      />
    </Page>
  )
}
