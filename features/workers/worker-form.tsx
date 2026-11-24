"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { notifyCreated, notifySaved } from "@/lib/crud"
import { useTeams, useWorkers } from "@/lib/store"
import { AreaF, FormGrid, NumF, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { initialsOf, todayISO } from "@/features/core-kit/format"
import { WorkerRole } from "@/types"
import type { Worker } from "@/types/workers"

const STATUSES: Worker["status"][] = ["available", "assigned", "on-leave", "inactive"]

const schema = z.object({
  name: z.string().trim().min(2, "Enter a name"),
  role: z.string().min(1, "Select a role"),
  phone: z.string().trim().min(5, "Enter a phone number"),
  email: z.string().trim().email("Enter a valid email"),
  experience: z.number().min(0).max(60),
  dailyWage: z.number().min(1, "Enter a daily wage"),
  status: z.string().min(1),
  joinDate: z.string().min(1, "Pick a join date"),
  teamId: z.string(),
  skills: z.string(),
})
type Values = z.infer<typeof schema>

function Body({ worker, close }: { worker?: Worker; close: () => void }) {
  const { add, update } = useWorkers()
  const { items: teams } = useTeams()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      name: worker?.name ?? "",
      role: worker?.role ?? WorkerRole.Laborer,
      phone: worker?.phone ?? "",
      email: worker?.email ?? "",
      experience: worker?.experience ?? 0,
      dailyWage: worker?.dailyWage ?? 0,
      status: worker?.status ?? "available",
      joinDate: worker?.joinDate ?? todayISO(),
      teamId: worker?.teamId ?? "",
      skills: worker?.skills.join(", ") ?? "",
    },
  })
  const submit = form.handleSubmit((v) => {
    const team = teams.find((t) => t.id === v.teamId)
    const skills = v.skills.split(",").map((s) => s.trim()).filter(Boolean)
    const base = {
      name: v.name,
      role: v.role as WorkerRole,
      phone: v.phone,
      email: v.email,
      experience: v.experience,
      dailyWage: v.dailyWage,
      status: v.status as Worker["status"],
      joinDate: v.joinDate,
      teamId: v.teamId,
      teamName: team?.name ?? "",
      skills,
      avatarInitials: initialsOf(v.name),
    }
    if (worker) {
      update(worker.id, base)
      notifySaved(v.name)
    } else {
      add({
        ...base,
        currentSite: "",
        currentProject: "",
        currentProjectId: "",
        rating: 0,
        attendance: [],
        workHistory: [],
        documents: [],
        certifications: [],
      })
      notifyCreated(v.name)
    }
    close()
  })
  return (
    <FormShell title={worker ? "Edit worker" : "New worker"} submitLabel={worker ? "Save changes" : "Add worker"} onSubmit={submit} close={close}>
      <TextF control={form.control} name="name" label="Full name" isRequired />
      <FormGrid>
        <SelF control={form.control} name="role" label="Role" options={toOptions(Object.values(WorkerRole))} />
        <SelF control={form.control} name="status" label="Status" options={toOptions(STATUSES)} />
        <TextF control={form.control} name="phone" label="Phone" type="tel" />
        <TextF control={form.control} name="email" label="Email" type="email" />
        <NumF control={form.control} name="experience" label="Experience (years)" max={60} />
        <NumF control={form.control} name="dailyWage" label="Daily wage (SGD)" currency />
        <TextF control={form.control} name="joinDate" label="Join date" type="date" />
        <SelF control={form.control} name="teamId" label="Team" placeholder="No team" options={teams.map((t) => ({ value: t.id, label: t.name }))} />
      </FormGrid>
      <AreaF control={form.control} name="skills" label="Skills" rows={2} hint="Separate with commas." />
    </FormShell>
  )
}

export function WorkerFormDialog({
  isOpen,
  onOpenChange,
  worker,
}: {
  isOpen: boolean
  onOpenChange: (o: boolean) => void
  worker?: Worker
}) {
  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
      {(close) => <Body worker={worker} close={close} />}
    </FormDialog>
  )
}
