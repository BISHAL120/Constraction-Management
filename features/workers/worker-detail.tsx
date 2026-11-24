"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  RiArchiveLine, RiCloseLine, RiDeleteBin6Line, RiEditLine, RiInboxUnarchiveLine, RiMailLine, RiPhoneLine, RiStarFill, RiUserLine,
} from "@remixicon/react"
import { Avatar } from "@/components/base/avatar/avatar"
import { Button } from "@/components/base/buttons/button"
import { Input } from "@/components/base/input/input"
import { Tab, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useProjects, useWorkers } from "@/lib/store"
import { useAllocations } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { totalAllocation, workerAllocations } from "@/features/core-kit/allocation"
import { useArchive } from "@/features/core-kit/archive"
import { fmtDate, fmtMoney } from "@/features/core-kit/format"
import { workerStatusColor } from "@/features/core-kit/people"
import {
  Card, DetailSkeleton, Empty, Kpi, KpiGrid, Page, PageTop, Pill, ProgressLine, ScrollTabList, SectionCard, useMounted,
} from "@/features/core-kit/ui"
import { AttendanceBoard } from "./attendance-board"
import { CertificationBoard } from "./certification-board"
import { LeaveBoard } from "./leave-board"
import { PayrollBoard } from "./payroll-board"
import { WorkerFormDialog } from "./worker-form"

export function WorkerDetail({ workerId }: { workerId: string }) {
  const mounted = useMounted()
  const router = useRouter()
  const allow = useCan()
  const { items: workers } = useWorkers()
  const { items: projects } = useProjects()
  const { items: allocations } = useAllocations()
  const archive = useArchive("worker")
  const [tab, setTab] = useState("overview")
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [skill, setSkill] = useState("")

  const worker = workers.find((w) => w.id === workerId)
  if (!mounted) return <Page><DetailSkeleton /></Page>
  if (!worker) {
    return (
      <Page>
        <PageTop title="Worker not found" crumbs={[{ label: "Workers", href: "/workers" }, { label: "Not found" }]} />
        <Empty icon={RiUserLine} title="Worker not found" description="No worker matches this link. They may have been deleted." />
      </Page>
    )
  }
  const alloc = workerAllocations(worker.id, projects, allocations)
  const total = totalAllocation(alloc)
  const archived = archive.isArchived(worker.id)
  const setSkills = (skills: string[]) => useWorkers.getState().update(worker.id, { skills })

  return (
    <Page>
      <PageTop
        crumbs={[{ label: "Workers", href: "/workers" }, { label: worker.name }]}
        title={
          <span className="flex items-center gap-3">
            <Avatar size="lg" initials={worker.avatarInitials} />
            {worker.name}
          </span>
        }
        description={`${worker.role} - joined ${fmtDate(worker.joinDate)}`}
        actions={
          <>
            {allow("workers", "edit") ? (
              <>
                <Button variant="secondary" leadingIcon={RiEditLine} onClick={() => setEditing(true)}>Edit</Button>
                <Button variant="secondary" leadingIcon={archived ? RiInboxUnarchiveLine : RiArchiveLine} onClick={() => archive.toggle(worker.id, worker.name)}>{archived ? "Restore" : "Archive"}</Button>
              </>
            ) : null}
            {allow("workers", "delete") ? <Button variant="danger" leadingIcon={RiDeleteBin6Line} onClick={() => setDeleting(true)}>Delete</Button> : null}
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <Pill color={workerStatusColor[worker.status]}>{worker.status}</Pill>
        {archived ? <Pill>Archived</Pill> : null}
      </div>
      <KpiGrid>
        <Kpi label="Rating" value={<span className="flex items-center gap-1"><RiStarFill className="size-5 text-chart-8" aria-hidden />{worker.rating.toFixed(1)}</span>} />
        <Kpi label="Experience" value={`${worker.experience} yrs`} />
        <Kpi label="Daily wage" value={fmtMoney(worker.dailyWage)} />
        <Kpi label="Allocation" value={`${total}%`} hint={total > 100 ? "Over-allocated" : `${alloc.length} active project${alloc.length === 1 ? "" : "s"}`} />
      </KpiGrid>

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <ScrollTabList aria-label="Worker sections">
          <Tab id="overview">Overview</Tab>
          <Tab id="attendance">Attendance</Tab>
          <Tab id="payroll">Payroll</Tab>
          <Tab id="certs" count={worker.certifications.length}>Certifications</Tab>
          <Tab id="leave">Leave</Tab>
          <Tab id="projects" count={alloc.length}>Projects</Tab>
        </ScrollTabList>

        <TabPanel id="overview">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <SectionCard title="Contact" className="lg:col-span-1">
              <ul className="flex flex-col gap-3 text-body-regular text-text-primary">
                <li className="flex items-center gap-2"><RiPhoneLine className="size-4 text-foreground-icon-secondary" aria-hidden /><a className="hover:underline" href={`tel:${worker.phone}`}>{worker.phone}</a></li>
                <li className="flex items-center gap-2 break-all"><RiMailLine className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden /><a className="hover:underline" href={`mailto:${worker.email}`}>{worker.email}</a></li>
                <li>Team: {worker.teamId ? <Link className="hover:underline" href={`/team/${worker.teamId}`}>{worker.teamName}</Link> : "None"}</li>
                <li>Site: {worker.currentSite || "None"}</li>
              </ul>
            </SectionCard>
            <SectionCard title="Skills" className="lg:col-span-2">
              <div className="flex flex-wrap gap-2">
                {worker.skills.length === 0 ? <p className="text-body-regular text-text-secondary">No skills yet.</p> : null}
                {worker.skills.map((s) => (
                  <span key={s} className="inline-flex items-center gap-1 rounded-md bg-background-secondary-default px-2 py-1 text-caption-1-medium text-text-primary">
                    {s}
                    {allow("workers", "edit") ? (
                      <button type="button" aria-label={`Remove ${s}`} onClick={() => setSkills(worker.skills.filter((x) => x !== s))} className="cursor-pointer rounded-sm text-foreground-icon-secondary outline-none hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                        <RiCloseLine className="size-3.5" aria-hidden />
                      </button>
                    ) : null}
                  </span>
                ))}
              </div>
              {allow("workers", "edit") ? (
                <form
                  className="mt-3 flex items-end gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const v = skill.trim()
                    if (v && !worker.skills.includes(v)) setSkills([...worker.skills, v])
                    setSkill("")
                  }}
                >
                  <Input aria-label="Add skill" placeholder="Add a skill" value={skill} onChange={setSkill} className="flex-1" />
                  <Button type="submit" variant="secondary">Add</Button>
                </form>
              ) : null}
            </SectionCard>
            <SectionCard title="Work history" className="lg:col-span-3">
              {worker.workHistory.length === 0 ? (
                <Empty icon={RiUserLine} title="No history yet" />
              ) : (
                <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {worker.workHistory.map((h) => (
                    <Card key={`${h.projectId}-${h.startDate}`} className="flex flex-col gap-1 p-4">
                      <span className="text-body-medium text-text-primary">{h.projectName}</span>
                      <span className="text-caption-1-medium text-text-secondary">{h.siteName} - {h.role}</span>
                      <span className="text-caption-1-medium text-text-secondary">{fmtDate(h.startDate)} to {fmtDate(h.endDate)} - performance {h.performance.toFixed(1)}</span>
                    </Card>
                  ))}
                </ul>
              )}
            </SectionCard>
          </div>
        </TabPanel>
        <TabPanel id="attendance"><AttendanceBoard workerId={worker.id} /></TabPanel>
        <TabPanel id="payroll"><PayrollBoard workerId={worker.id} /></TabPanel>
        <TabPanel id="certs"><CertificationBoard workerId={worker.id} /></TabPanel>
        <TabPanel id="leave"><LeaveBoard workerId={worker.id} /></TabPanel>
        <TabPanel id="projects">
          <SectionCard title="Project allocation" description={`${total}% of time allocated`}>
            {alloc.length === 0 ? (
              <Empty icon={RiUserLine} title="Not assigned" description="Assign this worker from a project's Team tab." />
            ) : (
              <div className="flex flex-col gap-3">
                {alloc.map((a) => (
                  <div key={a.projectId} className="flex flex-col gap-1">
                    <div className="flex justify-between text-body-regular">
                      <Link href={`/projects/${a.projectId}`} className="hover:underline">{a.projectName}</Link>
                      <span className="tabular-nums">{a.percent}%</span>
                    </div>
                    <ProgressLine value={a.percent} />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabPanel>
      </Tabs>

      <WorkerFormDialog isOpen={editing} onOpenChange={setEditing} worker={worker} />
      <ConfirmDelete
        isOpen={deleting}
        onOpenChange={setDeleting}
        subject={`worker ${worker.name}`}
        onConfirm={() => {
          removeWithUndo(useWorkers, worker.id, "Worker")
          setDeleting(false)
          router.push("/workers")
        }}
      />
    </Page>
  )
}
