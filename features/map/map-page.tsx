"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { RiBuilding2Line, RiFolderLine, RiMapPinLine } from "@remixicon/react"
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control"
import { useProjectTasks, useProjects, useSites } from "@/lib/store"
import { useArchive } from "@/features/core-kit/archive"
import { fmtCompact } from "@/features/core-kit/format"
import { siteCoords } from "@/features/core-kit/geo"
import { projectProgress, siteRollup } from "@/features/core-kit/metrics"
import { PROJECT_STATUSES, WORK_TYPES, projectStatusColor, siteStatusColor } from "@/features/core-kit/status"
import { useExpenses } from "@/lib/store"
import { Card, Empty, FilterSelect, Page, PageTop, Pill, ProgressLine, useMounted } from "@/features/core-kit/ui"
import { SearchField } from "@/components/base/search-field/search-field"
import { Skeleton } from "@/components/base/skeleton/skeleton"
import { WorkType } from "@/types"
import { MapView, type MapPoint } from "./map-view"

const TONES: Record<WorkType, string> = {
  [WorkType.Construction]: "bg-chart-1",
  [WorkType.Plumbing]: "bg-chart-4",
  [WorkType.Electrical]: "bg-chart-8",
  [WorkType.Interior]: "bg-chart-3",
  [WorkType.Painting]: "bg-chart-5",
  [WorkType.Landscaping]: "bg-chart-2",
  [WorkType.Roofing]: "bg-chart-6",
  [WorkType.HVAC]: "bg-chart-7",
}

type Layer = "all" | "projects" | "sites"

export function MapPage() {
  const mounted = useMounted()
  const { items: projects } = useProjects()
  const { items: sites } = useSites()
  const { items: tasks } = useProjectTasks()
  const { items: expenses } = useExpenses()
  const archivedProjects = useArchive("project")
  const archivedSites = useArchive("site")
  const [layer, setLayer] = useState<Layer>("all")
  const [status, setStatus] = useState("all")
  const [workType, setWorkType] = useState("all")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const filtersOn = status !== "all" || workType !== "all"
  const q = query.trim().toLowerCase()

  const visibleProjects = useMemo(
    () =>
      projects.filter(
        (p) =>
          !archivedProjects.isArchived(p.id) &&
          (status === "all" || p.status === status) &&
          (workType === "all" || p.workType === workType) &&
          (!q || `${p.name} ${p.siteName} ${p.location}`.toLowerCase().includes(q)),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projects, status, workType, q, archivedProjects.ids],
  )
  const visibleSites = useMemo(
    () =>
      sites.filter((s) => {
        if (archivedSites.isArchived(s.id)) return false
        if (q && !`${s.name} ${s.city} ${s.address}`.toLowerCase().includes(q)) return false
        if (!filtersOn) return true
        return visibleProjects.some((p) => p.siteId === s.id)
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sites, visibleProjects, q, filtersOn, archivedSites.ids],
  )

  const points: MapPoint[] = useMemo(() => {
    const out: MapPoint[] = []
    if (layer !== "sites") {
      visibleProjects.forEach((p) => {
        if (Number.isFinite(p.lat) && Number.isFinite(p.lng))
          out.push({ id: p.id, kind: "project", lat: p.lat, lng: p.lng, label: p.name, tone: TONES[p.workType] ?? "bg-chart-1" })
      })
    }
    if (layer !== "projects") {
      visibleSites.forEach((s) => {
        const c = siteCoords(s, projects)
        if (c) out.push({ id: s.id, kind: "site", lat: c.lat, lng: c.lng, label: s.name, tone: "bg-text-primary" })
      })
    }
    return out
  }, [layer, visibleProjects, visibleSites, projects])

  // Drop a selection that is filtered out.
  const activeId = selectedId && points.some((p) => p.id === selectedId) ? selectedId : null

  useEffect(() => {
    if (!activeId) return
    listRef.current?.querySelector<HTMLElement>(`[data-id="${activeId}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [activeId])

  const toggle = (id: string) => setSelectedId((cur) => (cur === id ? null : id))
  const listPoints = points

  return (
    <Page>
      <PageTop title="Map" description="Sites and projects on the map. Filter, then pick one in the list or on the map." />
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchField aria-label="Search the map" placeholder="Search sites and projects" value={query} onChange={setQuery} className="md:w-72" />
        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect label="Status" value={status} onChange={setStatus} options={PROJECT_STATUSES.map((s) => ({ value: s, label: s }))} />
          <FilterSelect label="Work type" value={workType} onChange={setWorkType} options={WORK_TYPES.map((s) => ({ value: s, label: s }))} />
          <SegmentedControl aria-label="Layers" selectedKeys={[layer]} onSelectionChange={(k) => setLayer(([...k][0] as Layer) ?? "all")}>
            <SegmentedControlItem id="all">All</SegmentedControlItem>
            <SegmentedControlItem id="projects">Projects</SegmentedControlItem>
            <SegmentedControlItem id="sites">Sites</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </div>

      {!mounted ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:h-[calc(100dvh-16rem)] lg:min-h-[28rem] lg:grid-cols-[22rem_1fr]">
          <MapView
            points={points}
            selectedId={activeId}
            onSelect={setSelectedId}
            className="h-[55dvh] min-h-72 lg:order-2 lg:h-full"
          />
          <Card className="flex min-h-0 flex-col overflow-hidden lg:order-1">
            <div className="flex items-center justify-between border-b border-border-button-default px-4 py-3">
              <h2 className="text-headline-medium text-text-primary">Locations</h2>
              <span className="text-caption-1-medium text-text-secondary">{listPoints.length} shown</span>
            </div>
            <div ref={listRef} className="flex max-h-96 flex-col gap-2 overflow-y-auto p-3 lg:max-h-none lg:flex-1">
              {listPoints.length === 0 ? (
                <Empty icon={RiMapPinLine} title="Nothing matches" description="Clear a filter or change the layer." />
              ) : (
                listPoints.map((pt) => {
                  const selected = pt.id === activeId
                  const project = pt.kind === "project" ? projects.find((p) => p.id === pt.id) : undefined
                  const site = pt.kind === "site" ? sites.find((s) => s.id === pt.id) : undefined
                  const prog = project
                    ? projectProgress(project, tasks)
                    : site
                      ? siteRollup(site, projects, tasks, expenses).progress
                      : 0
                  return (
                    <div
                      key={pt.id}
                      data-id={pt.id}
                      className={`rounded-2xl border p-3 transition-colors ${selected ? "border-accent-500 bg-background-secondary-default" : "border-border-button-default hover:bg-background-secondary-hover"}`}
                    >
                      <button type="button" onClick={() => toggle(pt.id)} aria-pressed={selected} className="flex w-full cursor-pointer flex-col gap-2 text-start outline-none focus-visible:underline">
                        <span className="flex items-start gap-2">
                          <span className={`mt-1 size-3 shrink-0 border border-background-primary-default ${pt.kind === "site" ? "rounded-xs" : "rounded-full"} ${pt.tone}`} aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-body-medium text-text-primary">{pt.label}</span>
                            <span className="block truncate text-caption-1-medium text-text-secondary">
                              {project ? `${project.siteName || "No site"} - ${project.workType}` : site ? `${site.city}, ${site.state}` : ""}
                            </span>
                          </span>
                          {pt.kind === "site" ? <RiBuilding2Line className="size-4 shrink-0 text-foreground-icon-secondary" aria-label="Site" /> : <RiFolderLine className="size-4 shrink-0 text-foreground-icon-secondary" aria-label="Project" />}
                        </span>
                        <span className="flex flex-wrap items-center gap-2">
                          {project ? <Pill color={projectStatusColor[project.status]}>{project.status}</Pill> : null}
                          {site ? <Pill color={siteStatusColor[site.status]}>{site.status}</Pill> : null}
                          <span className="text-caption-1-medium text-text-secondary tabular-nums">{prog}%</span>
                          {project ? <span className="text-caption-1-medium text-text-secondary">{fmtCompact(project.budget)}</span> : null}
                        </span>
                        <ProgressLine value={prog} />
                      </button>
                      {selected ? (
                        <Link href={pt.kind === "site" ? `/sites/${pt.id}` : `/projects/${pt.id}`} className="mt-2 inline-block text-body-medium text-accent-600 underline-offset-2 hover:underline">
                          Open {pt.kind}
                        </Link>
                      ) : null}
                    </div>
                  )
                })
              )}
            </div>
          </Card>
        </div>
      )}
    </Page>
  )
}
