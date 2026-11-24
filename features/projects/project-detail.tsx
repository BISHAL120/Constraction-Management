"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  RiArchiveLine, RiCalendarLine, RiCheckboxLine, RiDeleteBin6Line, RiEditLine, RiFileCopyLine, RiFlashlightLine,
  RiFolderLine, RiInboxUnarchiveLine, RiMoneyDollarCircleLine, RiRulerLine,
} from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Select, SelectItem } from "@/components/base/select/select"
import { Tab, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useClients, useExpenses, useProjectTasks, useProjects } from "@/lib/store"
import { useChangeOrders, useRfis, useRisks } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { ProjectMap } from "@/features/shared/project-map"
import { useArchive } from "@/features/core-kit/archive"
import { daysBetween, fmtDate, fmtMoney, todayISO } from "@/features/core-kit/format"
import { projectProgress, projectSpent, utilisation } from "@/features/core-kit/metrics"
import { PROJECT_TRANSITIONS, projectStatusColor, workTypeColor } from "@/features/core-kit/status"
import {
  DetailSkeleton, Empty, Kpi, KpiGrid, LinkBtn, Page, PageTop, Pill, ProgressLine, ScrollTabList, SectionCard, useMounted,
} from "@/features/core-kit/ui"
import { ProjectTaskStatus } from "@/types/projects"
import { useProjectActions } from "./project-actions"
import { ProjectActivity } from "./project-activity"
import { ProjectChangeOrders } from "./project-change-orders"
import { ProjectGantt } from "./project-gantt"
import { ProjectKanban } from "./project-kanban"
import { ProjectMilestones } from "./project-milestones"
import { QuickEditDialog } from "./project-quick-edit"
import { ProjectRfis } from "./project-rfis"
import { ProjectRisks } from "./project-risks"
import { ProjectTeam } from "./project-team"

export function ProjectDetail({ projectId, initialTab = "overview" }: { projectId: string; initialTab?: string }) {
  const mounted = useMounted()
  const router = useRouter()
  const allow = useCan()
  const { items: projects } = useProjects()
  const { items: tasks } = useProjectTasks()
  const { items: expenses } = useExpenses()
  const { items: clients } = useClients()
  const { items: rfis } = useRfis()
  const { items: risks } = useRisks()
  const { items: cos } = useChangeOrders()
  const archive = useArchive("project")
  const { duplicate, changeStatus } = useProjectActions()
  const [tab, setTab] = useState(initialTab)
  const [quick, setQuick] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const project = projects.find((p) => p.id === projectId)
  const own = useMemo(() => tasks.filter((t) => t.projectId === projectId), [tasks, projectId])

  if (!mounted) return <Page><DetailSkeleton /></Page>
  if (!project) {
    return (
      <Page>
        <PageTop title="Project not found" crumbs={[{ label: "Projects", href: "/projects" }, { label: "Not found" }]} />
        <Empty icon={RiFolderLine} title="Project not found" description="No project matches this link. It may have been deleted." />
      </Page>
    )
  }

  const client = clients.find((c) => c.id === project.clientId)
  const progress = projectProgress(project, tasks)
  const spent = projectSpent(project, expenses)
  const used = utilisation(spent, project.budget)
  const done = own.filter((t) => t.status === ProjectTaskStatus.Completed).length
  const left = daysBetween(todayISO(), project.expectedEndDate)
  const archived = archive.isArchived(project.id)
  const statusOptions = [project.status, ...PROJECT_TRANSITIONS[project.status]]

  return (
    <Page>
      <PageTop
        crumbs={[{ label: "Projects", href: "/projects" }, { label: project.name }]}
        title={project.name}
        description={`${project.siteName || "No site"} - ${project.location}`}
        actions={
          <>
            {allow("projects", "edit") ? (
              <>
                <Select
                  aria-label="Project status"
                  selectedKey={project.status}
                  onSelectionChange={(k) => {
                    const next = String(k)
                    if (next !== project.status) changeStatus(project, next as typeof project.status)
                  }}
                >
                  {statusOptions.map((s) => (
                    <SelectItem key={s} id={s}>{s}</SelectItem>
                  ))}
                </Select>
                <Button variant="secondary" leadingIcon={RiFlashlightLine} onClick={() => setQuick(true)}>Quick edit</Button>
                <LinkBtn href={`/projects/${project.id}/edit`} icon={RiEditLine}>Edit</LinkBtn>
              </>
            ) : null}
            {allow("projects", "create") ? (
              <Button variant="secondary" leadingIcon={RiFileCopyLine} onClick={() => duplicate(project)}>Duplicate</Button>
            ) : null}
            {allow("projects", "edit") ? (
              <Button variant="secondary" leadingIcon={archived ? RiInboxUnarchiveLine : RiArchiveLine} onClick={() => archive.toggle(project.id, project.name)}>
                {archived ? "Restore" : "Archive"}
              </Button>
            ) : null}
            {allow("projects", "delete") ? (
              <Button variant="danger" leadingIcon={RiDeleteBin6Line} onClick={() => setDeleting(true)}>Delete</Button>
            ) : null}
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <Pill color={projectStatusColor[project.status]}>{project.status}</Pill>
        <Pill color={workTypeColor[project.workType]}>{project.workType}</Pill>
        {archived ? <Pill>Archived</Pill> : null}
      </div>

      <KpiGrid>
        <Kpi label="Progress" value={`${progress}%`} icon={RiRulerLine} hint={own.length ? `${done} of ${own.length} tasks done` : "No tasks yet"} />
        <Kpi label="Budget used" value={`${used}%`} icon={RiMoneyDollarCircleLine} hint={`${fmtMoney(spent)} of ${fmtMoney(project.budget)}`} />
        <Kpi label="Open tasks" value={own.filter((t) => t.status === ProjectTaskStatus.Issued || t.status === ProjectTaskStatus.InProgress).length} icon={RiCheckboxLine} />
        <Kpi label={left >= 0 ? "Days remaining" : "Days overdue"} value={Math.abs(left)} icon={RiCalendarLine} hint={`Ends ${fmtDate(project.expectedEndDate)}`} />
      </KpiGrid>

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <ScrollTabList aria-label="Project sections">
          <Tab id="overview">Overview</Tab>
          <Tab id="tasks" count={own.length}>Tasks</Tab>
          <Tab id="timeline">Timeline</Tab>
          <Tab id="changes" count={cos.filter((c) => c.projectId === project.id).length || undefined}>Change orders</Tab>
          <Tab id="rfis" count={rfis.filter((r) => r.projectId === project.id && r.status === "Open").length || undefined}>RFIs</Tab>
          <Tab id="risks" count={risks.filter((r) => r.projectId === project.id && r.status !== "Closed").length || undefined}>Risks</Tab>
          <Tab id="team" count={project.workerIds.length}>Team</Tab>
          <Tab id="activity">Activity</Tab>
        </ScrollTabList>

        <TabPanel id="overview">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="flex flex-col gap-4 lg:col-span-2">
              <SectionCard title="About">
                <p className="text-body-regular text-text-primary">{project.description}</p>
                <dl className="mt-4 grid grid-cols-2 gap-4 text-body-regular">
                  <div><dt className="text-caption-1-medium text-text-secondary">Client</dt><dd>{client ? <Link href={`/clients/${client.id}`} className="underline-offset-2 hover:underline">{client.companyName || client.name}</Link> : "Not set"}</dd></div>
                  <div><dt className="text-caption-1-medium text-text-secondary">Team</dt><dd>{project.teamId ? <Link href={`/team/${project.teamId}`} className="underline-offset-2 hover:underline">{project.teamName}</Link> : "Not set"}</dd></div>
                  <div><dt className="text-caption-1-medium text-text-secondary">Start</dt><dd>{fmtDate(project.startDate)}</dd></div>
                  <div><dt className="text-caption-1-medium text-text-secondary">Expected end</dt><dd>{fmtDate(project.expectedEndDate)}</dd></div>
                </dl>
                {project.clientExpectations ? (
                  <div className="mt-4 rounded-2xl bg-background-secondary-default p-3">
                    <p className="text-caption-1-medium text-text-secondary">Client expectations</p>
                    <p className="mt-1 text-body-regular text-text-primary">{project.clientExpectations}</p>
                  </div>
                ) : null}
                <div className="mt-4 flex flex-col gap-1.5">
                  <div className="flex justify-between text-caption-1-medium text-text-secondary"><span>Overall progress</span><span>{progress}%</span></div>
                  <ProgressLine value={progress} />
                </div>
              </SectionCard>
              <ProjectMilestones project={project} />
            </div>
            <div className="flex flex-col gap-4">
              <SectionCard title="Location">
                <ProjectMap lat={project.lat} lng={project.lng} locationName={project.location} className="h-56" />
              </SectionCard>
            </div>
          </div>
        </TabPanel>
        <TabPanel id="tasks"><ProjectKanban projectId={project.id} /></TabPanel>
        <TabPanel id="timeline"><ProjectGantt projectId={project.id} /></TabPanel>
        <TabPanel id="changes"><ProjectChangeOrders projectId={project.id} /></TabPanel>
        <TabPanel id="rfis"><ProjectRfis projectId={project.id} /></TabPanel>
        <TabPanel id="risks"><ProjectRisks projectId={project.id} /></TabPanel>
        <TabPanel id="team"><ProjectTeam project={project} /></TabPanel>
        <TabPanel id="activity"><ProjectActivity project={project} /></TabPanel>
      </Tabs>

      <QuickEditDialog project={quick ? project : null} onOpenChange={(o) => !o && setQuick(false)} />
      <ConfirmDelete
        isOpen={deleting}
        onOpenChange={setDeleting}
        subject={`project ${project.name}`}
        onConfirm={() => {
          removeWithUndo(useProjects, project.id, "Project")
          setDeleting(false)
          router.push("/projects")
        }}
      />
    </Page>
  )
}
