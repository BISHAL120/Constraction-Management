"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import {
  RiAddLine, RiArchiveLine, RiDeleteBin6Line, RiEditLine, RiFolderLine, RiHistoryLine, RiInboxUnarchiveLine, RiStarFill, RiTeamLine,
  RiUserUnfollowLine,
} from "@remixicon/react"
import { Avatar } from "@/components/base/avatar/avatar"
import { Button } from "@/components/base/buttons/button"
import { Tab, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, removeWithUndo } from "@/lib/crud"
import { useProjects, useTeams, useWorkers } from "@/lib/store"
import { useCan, useSession } from "@/lib/store/session"
import { useArchive } from "@/features/core-kit/archive"
import { AreaF, FormGrid, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, initialsOf, todayISO, uid } from "@/features/core-kit/format"
import { projectStatusColor, workTypeColor } from "@/features/core-kit/status"
import {
  Card, DetailSkeleton, Empty, Kpi, KpiGrid, Page, PageTop, Pill, RowActions, ScrollTabList, SectionCard, useMounted,
} from "@/features/core-kit/ui"
import { TeamRole } from "@/types"
import type { Team, TeamActivityLog, TeamMember } from "@/types/team"
import { TeamFormDialog } from "./team-form"

const STATUS_COLOR = { active: "lime", idle: "yellow", completed: "neutral" } as const

const memberSchema = z.object({ workerId: z.string().min(1, "Select a worker"), role: z.string().min(1) })

function AddMember({ team, close }: { team: Team; close: () => void }) {
  const { items: workers } = useWorkers()
  const pool = workers.filter((w) => !team.members.some((m) => m.workerId === w.id) && w.status !== "inactive")
  const form = useForm<{ workerId: string; role: string }>({
    resolver: zodResolver(memberSchema) as Resolver<{ workerId: string; role: string }>,
    defaultValues: { workerId: "", role: TeamRole.Member },
  })
  const submit = form.handleSubmit((v) => {
    const w = workers.find((x) => x.id === v.workerId)
    if (!w) return
    const member: TeamMember = {
      id: uid("tm"),
      name: w.name,
      role: v.role as TeamRole,
      avatarInitials: w.avatarInitials,
      workerId: w.id,
      email: w.email,
      phone: w.phone,
      joinDate: todayISO(),
      performance: w.rating,
      skills: w.skills.slice(0, 3),
    }
    const members = [...team.members, member]
    useTeams.getState().update(team.id, { members, memberCount: members.length })
    useWorkers.getState().update(w.id, { teamId: team.id, teamName: team.name })
    notifyCreated(`${w.name} added`)
    close()
  })
  return (
    <FormShell title="Add member" description={team.name} submitLabel="Add" onSubmit={submit} close={close}>
      <SelF control={form.control} name="workerId" label="Worker" options={pool.map((w) => ({ value: w.id, label: `${w.name} (${w.role})` }))} />
      <SelF control={form.control} name="role" label="Role in team" options={toOptions(Object.values(TeamRole))} />
    </FormShell>
  )
}

const logSchema = z.object({
  title: z.string().trim().min(3, "Enter a title"),
  description: z.string().trim(),
  type: z.string().min(1),
  date: z.string().min(1),
  user: z.string().trim().min(2, "Enter a name"),
})
type LogValues = z.infer<typeof logSchema>

function AddLog({ team, close }: { team: Team; close: () => void }) {
  const role = useSession((s) => s.role)
  const form = useForm<LogValues>({
    resolver: zodResolver(logSchema) as Resolver<LogValues>,
    defaultValues: { title: "", description: "", type: "progress", date: todayISO(), user: role },
  })
  const submit = form.handleSubmit((v) => {
    const entry: TeamActivityLog = { id: uid("tlog"), ...v, type: v.type as TeamActivityLog["type"] }
    useTeams.getState().update(team.id, { activityLogs: [entry, ...team.activityLogs] })
    notifyCreated("Activity")
    close()
  })
  return (
    <FormShell title="Log activity" submitLabel="Add entry" onSubmit={submit} close={close}>
      <TextF control={form.control} name="title" label="Title" />
      <AreaF control={form.control} name="description" label="Details" />
      <FormGrid>
        <SelF control={form.control} name="type" label="Type" options={toOptions(["progress", "issue", "milestone", "change", "training"])} />
        <TextF control={form.control} name="date" label="Date" type="date" />
        <TextF control={form.control} name="user" label="By" />
      </FormGrid>
    </FormShell>
  )
}

export function TeamDetail({ teamId }: { teamId: string }) {
  const mounted = useMounted()
  const router = useRouter()
  const allow = useCan()
  const { items: teams } = useTeams()
  const { items: projects } = useProjects()
  const archive = useArchive("team")
  const [tab, setTab] = useState("overview")
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [adding, setAdding] = useState(false)
  const [logging, setLogging] = useState(false)

  const team = teams.find((t) => t.id === teamId)
  if (!mounted) return <Page><DetailSkeleton /></Page>
  if (!team) {
    return (
      <Page>
        <PageTop title="Team not found" crumbs={[{ label: "Teams", href: "/team" }, { label: "Not found" }]} />
        <Empty icon={RiTeamLine} title="Team not found" description="No team matches this link. It may have been deleted." />
      </Page>
    )
  }
  const own = projects.filter((p) => p.teamId === team.id)
  const current = projects.find((p) => p.id === team.projectId)
  const archived = archive.isArchived(team.id)
  const canEdit = allow("team", "edit")
  const setMembers = (members: TeamMember[]) => useTeams.getState().update(team.id, { members, memberCount: members.length })

  return (
    <Page>
      <PageTop
        crumbs={[{ label: "Teams", href: "/team" }, { label: team.name }]}
        title={team.name}
        description={`${team.workType}${team.siteName ? ` - ${team.siteName}` : ""}`}
        actions={
          <>
            {canEdit ? (
              <>
                <Button variant="secondary" leadingIcon={RiEditLine} onClick={() => setEditing(true)}>Edit</Button>
                <Button variant="secondary" leadingIcon={archived ? RiInboxUnarchiveLine : RiArchiveLine} onClick={() => archive.toggle(team.id, team.name)}>{archived ? "Restore" : "Archive"}</Button>
              </>
            ) : null}
            {allow("team", "delete") ? <Button variant="danger" leadingIcon={RiDeleteBin6Line} onClick={() => setDeleting(true)}>Delete</Button> : null}
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <Pill color={STATUS_COLOR[team.status]}>{team.status}</Pill>
        <Pill color={workTypeColor[team.workType]}>{team.workType}</Pill>
        {archived ? <Pill>Archived</Pill> : null}
      </div>
      <KpiGrid>
        <Kpi label="Members" value={team.members.length} icon={RiTeamLine} />
        <Kpi label="Performance" value={<span className="flex items-center gap-1"><RiStarFill className="size-5 text-chart-8" aria-hidden />{team.avgPerformance.toFixed(1)}</span>} />
        <Kpi label="Active projects" value={own.filter((p) => p.status === "In Progress").length} icon={RiFolderLine} />
        <Kpi label="Formed" value={fmtDate(team.formationDate, "MMM yyyy")} />
      </KpiGrid>

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <ScrollTabList aria-label="Team sections">
          <Tab id="overview">Overview</Tab>
          <Tab id="members" count={team.members.length}>Members</Tab>
          <Tab id="projects" count={own.length}>Projects</Tab>
          <Tab id="activity" count={team.activityLogs.length}>Activity</Tab>
        </ScrollTabList>

        <TabPanel id="overview">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SectionCard title="Specialty">
              <p className="text-body-regular text-text-primary">{team.specialty}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {team.skills.map((s) => <span key={s} className="rounded-md bg-background-secondary-default px-2 py-1 text-caption-1-medium text-text-primary">{s}</span>)}
              </div>
            </SectionCard>
            <SectionCard title="Current assignment">
              {current ? (
                <Link href={`/projects/${current.id}`} className="flex flex-col gap-1 rounded-2xl bg-background-secondary-default p-3 hover:bg-background-secondary-hover">
                  <span className="text-body-medium text-text-primary">{current.name}</span>
                  <span className="text-caption-1-medium text-text-secondary">{current.siteName}</span>
                  <Pill color={projectStatusColor[current.status]}>{current.status}</Pill>
                </Link>
              ) : (
                <Empty icon={RiFolderLine} title="No current project" description="Edit the team to assign one." />
              )}
              <p className="mt-3 text-body-regular text-text-secondary">Lead: {team.leadId ? <Link className="text-text-primary hover:underline" href={`/workers/${team.leadId}`}>{team.leadName}</Link> : "Not set"}</p>
            </SectionCard>
          </div>
        </TabPanel>

        <TabPanel id="members">
          <SectionCard
            title="Members"
            action={allow("team", "edit") ? <Button size="small" leadingIcon={RiAddLine} onClick={() => setAdding(true)}>Add member</Button> : null}
          >
            {team.members.length === 0 ? (
              <Empty icon={RiTeamLine} title="No members yet" description="Add workers to this team." />
            ) : (
              <ul className="flex flex-col divide-y divide-border-button-default">
                {team.members.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 py-3">
                    <Avatar size="md" initials={m.avatarInitials || initialsOf(m.name)} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      {m.workerId ? <Link className="truncate text-body-medium text-text-primary hover:underline" href={`/workers/${m.workerId}`}>{m.name}</Link> : <span className="truncate text-body-medium text-text-primary">{m.name}</span>}
                      <span className="truncate text-caption-1-medium text-text-secondary">{m.role}{m.performance ? ` - ${m.performance.toFixed(1)} rating` : ""}</span>
                    </div>
                    <RowActions
                      label={`Actions for ${m.name}`}
                      actions={[
                        ...Object.values(TeamRole).filter((r) => r !== m.role).map((r) => ({
                          label: `Make ${r}`,
                          hidden: !canEdit,
                          onSelect: () => setMembers(team.members.map((x) => (x.id === m.id ? { ...x, role: r } : x))),
                        })),
                        {
                          label: "Remove from team",
                          icon: RiUserUnfollowLine,
                          danger: true,
                          hidden: !canEdit,
                          onSelect: () => {
                            const prev = team.members
                            setMembers(prev.filter((x) => x.id !== m.id))
                            if (m.workerId) useWorkers.getState().update(m.workerId, { teamId: "", teamName: "" })
                            toast(`${m.name} removed`, {
                              status: "success",
                              actions: [{ label: "Undo", onClick: () => { setMembers(prev); if (m.workerId) useWorkers.getState().update(m.workerId, { teamId: team.id, teamName: team.name }) } }],
                            })
                          },
                        },
                      ]}
                    />
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </TabPanel>

        <TabPanel id="projects">
          <SectionCard title="Projects">
            {own.length === 0 ? (
              <Empty icon={RiFolderLine} title="No projects" description="Projects assigned to this team show up here." />
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {own.map((p) => (
                  <Link key={p.id} href={`/projects/${p.id}`}>
                    <Card className="flex h-full flex-col gap-1 p-4 hover:bg-background-secondary-hover">
                      <span className="text-body-medium text-text-primary">{p.name}</span>
                      <span className="text-caption-1-medium text-text-secondary">{p.siteName}</span>
                      <div><Pill color={projectStatusColor[p.status]}>{p.status}</Pill></div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>
        </TabPanel>

        <TabPanel id="activity">
          <SectionCard
            title="Activity"
            action={canEdit ? <Button size="small" leadingIcon={RiAddLine} onClick={() => setLogging(true)}>Log activity</Button> : null}
          >
            {team.activityLogs.length === 0 ? (
              <Empty icon={RiHistoryLine} title="No activity" description="Log training, milestones and issues." />
            ) : (
              <div className="flex flex-col gap-3">
                {[...team.activityLogs].sort((a, b) => b.date.localeCompare(a.date)).map((l) => (
                  <Card key={l.id} className="flex flex-col gap-1 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col"><span className="text-body-medium text-text-primary">{l.title}</span><span className="text-caption-1-medium text-text-secondary">{l.user} - {fmtDate(l.date)}</span></div>
                      <div className="flex items-center gap-1">
                        <Pill>{l.type}</Pill>
                        <RowActions
                          label="Activity actions"
                          actions={[{
                            label: "Delete",
                            icon: RiDeleteBin6Line,
                            danger: true,
                            hidden: !allow("team", "delete"),
                            onSelect: () => {
                              const prev = team.activityLogs
                              useTeams.getState().update(team.id, { activityLogs: prev.filter((x) => x.id !== l.id) })
                              toast("Entry deleted", { status: "success", actions: [{ label: "Undo", onClick: () => useTeams.getState().update(team.id, { activityLogs: prev }) }] })
                            },
                          }]}
                        />
                      </div>
                    </div>
                    {l.description ? <p className="text-body-regular text-text-primary">{l.description}</p> : null}
                  </Card>
                ))}
              </div>
            )}
          </SectionCard>
        </TabPanel>
      </Tabs>

      <TeamFormDialog isOpen={editing} onOpenChange={setEditing} team={team} />
      <FormDialog isOpen={adding} onOpenChange={setAdding}>{(close) => <AddMember team={team} close={close} />}</FormDialog>
      <FormDialog isOpen={logging} onOpenChange={setLogging}>{(close) => <AddLog team={team} close={close} />}</FormDialog>
      <ConfirmDelete
        isOpen={deleting}
        onOpenChange={setDeleting}
        subject={`team ${team.name}`}
        onConfirm={() => {
          removeWithUndo(useTeams, team.id, "Team")
          setDeleting(false)
          router.push("/team")
        }}
      />
    </Page>
  )
}
