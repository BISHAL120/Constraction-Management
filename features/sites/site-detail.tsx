"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  RiArchiveLine, RiBuilding2Line, RiCalendarLine, RiDeleteBin6Line, RiEditLine, RiFolderLine, RiInboxUnarchiveLine,
  RiMoneyDollarCircleLine, RiRulerLine, RiTeamLine,
} from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Tab, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useExpenses, useProjectTasks, useProjects, useSites } from "@/lib/store"
import { useIncidents, useSiteDiary, useSitePhotos } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { ProjectMap } from "@/features/shared/project-map"
import { useArchive } from "@/features/core-kit/archive"
import { daysBetween, fmtCompact, fmtDate, fmtMoney, todayISO } from "@/features/core-kit/format"
import { siteCoords } from "@/features/core-kit/geo"
import { projectProgress, projectSpent, siteRollup, utilisation } from "@/features/core-kit/metrics"
import { projectStatusColor, siteStatusColor } from "@/features/core-kit/status"
import {
  Card, DetailSkeleton, Empty, Kpi, KpiGrid, Page, PageTop, Pill, ProgressLine, ScrollTabList, SectionCard, useMounted,
} from "@/features/core-kit/ui"
import { SiteDiary } from "./site-diary"
import { SiteFormDialog } from "./site-form"
import { SitePhotos } from "./site-photos"
import { SiteSafety } from "./site-safety"

export function SiteDetail({ siteId }: { siteId: string }) {
  const mounted = useMounted()
  const router = useRouter()
  const allow = useCan()
  const { items: sites } = useSites()
  const { items: projects } = useProjects()
  const { items: tasks } = useProjectTasks()
  const { items: expenses } = useExpenses()
  const { items: diary } = useSiteDiary()
  const { items: photos } = useSitePhotos()
  const { items: incidents } = useIncidents()
  const archive = useArchive("site")
  const [tab, setTab] = useState("overview")
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const site = sites.find((s) => s.id === siteId)
  const siteProjects = useMemo(() => projects.filter((p) => p.siteId === siteId), [projects, siteId])
  const rollup = useMemo(() => (site ? siteRollup(site, projects, tasks, expenses) : null), [site, projects, tasks, expenses])

  if (!mounted) return <Page><DetailSkeleton /></Page>

  if (!site || !rollup) {
    return (
      <Page>
        <PageTop title="Site not found" crumbs={[{ label: "Sites", href: "/sites" }, { label: "Not found" }]} />
        <Empty icon={RiBuilding2Line} title="Site not found" description="No site matches this link. It may have been deleted." />
      </Page>
    )
  }

  const coords = siteCoords(site, projects)
  const archived = archive.isArchived(site.id)
  const used = utilisation(rollup.spent, rollup.budget)
  const remaining = daysBetween(todayISO(), site.estimatedEndDate)
  const openIncidents = incidents.filter((i) => i.siteId === site.id && i.status !== "Closed").length

  return (
    <Page>
      <PageTop
        crumbs={[{ label: "Sites", href: "/sites" }, { label: site.name }]}
        title={site.name}
        description={`${site.address}, ${site.city}, ${site.state}`}
        actions={
          <>
            {allow("sites", "edit") ? (
              <>
                <Button variant="secondary" leadingIcon={RiEditLine} onClick={() => setEditing(true)}>Edit</Button>
                <Button
                  variant="secondary"
                  leadingIcon={archived ? RiInboxUnarchiveLine : RiArchiveLine}
                  onClick={() => archive.toggle(site.id, site.name)}
                >
                  {archived ? "Restore" : "Archive"}
                </Button>
              </>
            ) : null}
            {allow("sites", "delete") ? (
              <Button variant="danger" leadingIcon={RiDeleteBin6Line} onClick={() => setDeleting(true)}>Delete</Button>
            ) : null}
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <Pill color={siteStatusColor[site.status]}>{site.status}</Pill>
        {archived ? <Pill>Archived</Pill> : null}
      </div>

      <KpiGrid>
        <Kpi label="Progress" value={`${rollup.progress}%`} icon={RiRulerLine} hint="Weighted across projects" />
        <Kpi label="Budget used" value={`${used}%`} icon={RiMoneyDollarCircleLine} hint={`${fmtCompact(rollup.spent)} of ${fmtCompact(rollup.budget)}`} />
        <Kpi label="Projects / workers" value={`${rollup.projectCount} / ${rollup.workerCount}`} icon={RiTeamLine} />
        <Kpi label={remaining >= 0 ? "Days remaining" : "Days overdue"} value={Math.abs(remaining)} icon={RiCalendarLine} hint={`Ends ${fmtDate(site.estimatedEndDate)}`} />
      </KpiGrid>

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <ScrollTabList aria-label="Site sections">
          <Tab id="overview">Overview</Tab>
          <Tab id="projects" count={siteProjects.length}>Projects</Tab>
          <Tab id="diary" count={diary.filter((d) => d.siteId === site.id).length}>Diary</Tab>
          <Tab id="photos" count={photos.filter((p) => p.siteId === site.id).length}>Photos</Tab>
          <Tab id="safety" count={openIncidents || undefined}>Safety</Tab>
        </ScrollTabList>

        <TabPanel id="overview">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <SectionCard title="About this site" className="lg:col-span-2">
              <p className="text-body-regular text-text-primary">{site.description || "No description."}</p>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-body-regular">
                <div><dt className="text-caption-1-medium text-text-secondary">Start date</dt><dd>{fmtDate(site.startDate)}</dd></div>
                <div><dt className="text-caption-1-medium text-text-secondary">Estimated end</dt><dd>{fmtDate(site.estimatedEndDate)}</dd></div>
                <div><dt className="text-caption-1-medium text-text-secondary">Budget</dt><dd>{fmtMoney(rollup.budget)}</dd></div>
                <div><dt className="text-caption-1-medium text-text-secondary">Spent</dt><dd>{fmtMoney(rollup.spent)}</dd></div>
              </dl>
            </SectionCard>
            <SectionCard title="Location">
              {coords ? (
                <ProjectMap lat={coords.lat} lng={coords.lng} locationName={site.name} className="h-56" />
              ) : (
                <Empty icon={RiBuilding2Line} title="No location" description="Edit the site and drop a pin on the map." />
              )}
            </SectionCard>
          </div>
        </TabPanel>

        <TabPanel id="projects">
          {siteProjects.length === 0 ? (
            <Empty icon={RiFolderLine} title="No projects at this site" description="Create a project and pick this site." />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {siteProjects.map((p) => {
                const prog = projectProgress(p, tasks)
                const spent = projectSpent(p, expenses)
                const budget = p.budget
                return (
                  <Link key={p.id} href={`/projects/${p.id}`} className="rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                    <Card className="flex h-full flex-col gap-3 p-4 transition-colors hover:bg-background-secondary-hover">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-headline-medium text-text-primary">{p.name}</span>
                        <Pill color={projectStatusColor[p.status]}>{p.status}</Pill>
                      </div>
                      <ProgressLine value={prog} />
                      <div className="flex justify-between text-caption-1-medium text-text-secondary">
                        <span>{prog}% complete</span>
                        <span>{fmtCompact(spent)} / {fmtCompact(budget)}</span>
                      </div>
                    </Card>
                  </Link>
                )
              })}
            </div>
          )}
        </TabPanel>
        <TabPanel id="diary"><SiteDiary siteId={site.id} /></TabPanel>
        <TabPanel id="photos"><SitePhotos siteId={site.id} /></TabPanel>
        <TabPanel id="safety"><SiteSafety siteId={site.id} /></TabPanel>
      </Tabs>

      <SiteFormDialog isOpen={editing} onOpenChange={setEditing} site={site} />
      <ConfirmDelete
        isOpen={deleting}
        onOpenChange={setDeleting}
        subject={`site ${site.name}`}
        onConfirm={() => {
          removeWithUndo(useSites, site.id, "Site")
          setDeleting(false)
          router.push("/sites")
        }}
      />
    </Page>
  )
}
