"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { notifyCreated, notifySaved } from "@/lib/crud"
import { useProjects, useTeams, useWorkers } from "@/lib/store"
import { AreaF, SelF, TextF, FormGrid, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { todayISO } from "@/features/core-kit/format"
import { WORK_TYPES } from "@/features/core-kit/status"
import { WorkType } from "@/types"
import type { Team } from "@/types/team"

const schema = z.object({
  name: z.string().trim().min(3, "Enter a team name"),
  workType: z.string().min(1),
  status: z.string().min(1),
  specialty: z.string().trim().min(3, "Describe the specialty"),
  leadId: z.string(),
  projectId: z.string(),
  skills: z.string(),
})
type Values = z.infer<typeof schema>

function Body({ team, close }: { team?: Team; close: () => void }) {
  const { add, update } = useTeams()
  const { items: workers } = useWorkers()
  const { items: projects } = useProjects()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      name: team?.name ?? "",
      workType: team?.workType ?? WorkType.Construction,
      status: team?.status ?? "active",
      specialty: team?.specialty ?? "",
      leadId: team?.leadId ?? "",
      projectId: team?.projectId ?? "",
      skills: team?.skills.join(", ") ?? "",
    },
  })
  const submit = form.handleSubmit((v) => {
    const lead = workers.find((w) => w.id === v.leadId)
    const project = projects.find((p) => p.id === v.projectId)
    const data = {
      name: v.name,
      workType: v.workType as WorkType,
      status: v.status as Team["status"],
      specialty: v.specialty,
      leadId: v.leadId,
      leadName: lead?.name ?? "",
      projectId: v.projectId,
      projectName: project?.name ?? "",
      siteName: project?.siteName ?? "",
      skills: v.skills.split(",").map((s) => s.trim()).filter(Boolean),
    }
    if (team) {
      update(team.id, data)
      notifySaved(v.name)
    } else {
      add({
        ...data,
        memberCount: 0,
        formationDate: todayISO(),
        completedProjects: 0,
        activeProjects: project ? 1 : 0,
        avgPerformance: 0,
        avgTenure: 0,
        completedProjectIds: [],
        upcomingProjectIds: [],
        members: [],
        activityLogs: [],
      })
      notifyCreated(v.name)
    }
    close()
  })
  return (
    <FormShell title={team ? "Edit team" : "New team"} submitLabel={team ? "Save changes" : "Create team"} onSubmit={submit} close={close}>
      <TextF control={form.control} name="name" label="Team name" isRequired />
      <FormGrid>
        <SelF control={form.control} name="workType" label="Work type" options={toOptions(WORK_TYPES)} />
        <SelF control={form.control} name="status" label="Status" options={toOptions(["active", "idle", "completed"])} />
        <SelF control={form.control} name="leadId" label="Team lead" placeholder="No lead" options={workers.map((w) => ({ value: w.id, label: w.name }))} />
        <SelF control={form.control} name="projectId" label="Current project" placeholder="None" options={projects.map((p) => ({ value: p.id, label: p.name }))} />
      </FormGrid>
      <AreaF control={form.control} name="specialty" label="Specialty" rows={2} />
      <AreaF control={form.control} name="skills" label="Skills" rows={2} hint="Separate with commas." />
    </FormShell>
  )
}

export function TeamFormDialog({ isOpen, onOpenChange, team }: { isOpen: boolean; onOpenChange: (o: boolean) => void; team?: Team }) {
  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
      {(close) => <Body team={team} close={close} />}
    </FormDialog>
  )
}
