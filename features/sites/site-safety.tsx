"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiDeleteBin6Line, RiEditLine, RiShieldCheckLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import type { ChipColor } from "@/components/base/badges/chip"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useCan } from "@/lib/store/session"
import { useIncidents } from "@/lib/store/core"
import { AreaF, FormGrid, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, todayISO } from "@/features/core-kit/format"
import { Card, Empty, FilterSelect, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import type { Incident, IncidentSeverity, IncidentStatus, IncidentType } from "@/types/core-ext"

const TYPES: IncidentType[] = ["Near miss", "First aid", "Injury", "Property damage", "Unsafe act"]
const SEVERITIES: IncidentSeverity[] = ["Low", "Medium", "High", "Critical"]
const STATUSES: IncidentStatus[] = ["Open", "Investigating", "Closed"]
const sevColor: Record<IncidentSeverity, ChipColor> = { Low: "neutral", Medium: "yellow", High: "orange", Critical: "rose" }
const statusColor: Record<IncidentStatus, ChipColor> = { Open: "rose", Investigating: "yellow", Closed: "lime" }

const schema = z.object({
  title: z.string().trim().min(3, "Enter a title"),
  type: z.string().min(1),
  severity: z.string().min(1),
  status: z.string().min(1),
  date: z.string().min(1, "Pick a date"),
  reportedBy: z.string().trim().min(2, "Enter the reporter"),
  description: z.string().trim().min(3, "Describe what happened"),
  correctiveAction: z.string().trim(),
})
type Values = z.infer<typeof schema>

function IncidentForm({ siteId, incident, close }: { siteId: string; incident?: Incident; close: () => void }) {
  const { add, update } = useIncidents()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      title: incident?.title ?? "",
      type: incident?.type ?? "Near miss",
      severity: incident?.severity ?? "Low",
      status: incident?.status ?? "Open",
      date: incident?.date ?? todayISO(),
      reportedBy: incident?.reportedBy ?? "",
      description: incident?.description ?? "",
      correctiveAction: incident?.correctiveAction ?? "",
    },
  })
  const submit = form.handleSubmit((v) => {
    const data = { ...v, type: v.type as IncidentType, severity: v.severity as IncidentSeverity, status: v.status as IncidentStatus }
    if (incident) {
      update(incident.id, data)
      notifySaved("Incident")
    } else {
      add({ ...data, siteId })
      notifyCreated("Incident")
    }
    close()
  })
  return (
    <FormShell title={incident ? "Edit incident" : "Report incident"} onSubmit={submit} close={close} submitLabel={incident ? "Save" : "Report"}>
      <TextF control={form.control} name="title" label="Title" />
      <FormGrid>
        <SelF control={form.control} name="type" label="Type" options={toOptions(TYPES)} />
        <SelF control={form.control} name="severity" label="Severity" options={toOptions(SEVERITIES)} />
        <SelF control={form.control} name="status" label="Status" options={toOptions(STATUSES)} />
        <TextF control={form.control} name="date" label="Date" type="date" />
      </FormGrid>
      <TextF control={form.control} name="reportedBy" label="Reported by" />
      <AreaF control={form.control} name="description" label="What happened" />
      <AreaF control={form.control} name="correctiveAction" label="Corrective action" rows={2} />
    </FormShell>
  )
}

export function SiteSafety({ siteId }: { siteId: string }) {
  const allow = useCan()
  const { items } = useIncidents()
  const [sev, setSev] = useState("all")
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Incident | undefined>()
  const [deleting, setDeleting] = useState<Incident | null>(null)

  const own = useMemo(
    () => items.filter((i) => i.siteId === siteId && (sev === "all" || i.severity === sev)).sort((a, b) => b.date.localeCompare(a.date)),
    [items, siteId, sev],
  )
  const openCount = items.filter((i) => i.siteId === siteId && i.status !== "Closed").length

  return (
    <SectionCard
      title="Safety incident log"
      description={`${openCount} open incident${openCount === 1 ? "" : "s"}`}
      action={
        <div className="flex items-center gap-2">
          <FilterSelect label="Severity" value={sev} onChange={setSev} options={toOptions(SEVERITIES)} />
          {allow("sites", "create") ? (
            <Button size="small" leadingIcon={RiAddLine} onClick={() => { setEditing(undefined); setOpen(true) }}>
              Report
            </Button>
          ) : null}
        </div>
      }
    >
      {own.length === 0 ? (
        <Empty icon={RiShieldCheckLine} title="No incidents logged" description="Good news, or nothing reported yet." />
      ) : (
        <div className="flex flex-col gap-3">
          {own.map((i) => (
            <Card key={i.id} className="flex flex-col gap-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-body-medium text-text-primary">{i.title}</span>
                  <span className="text-caption-1-medium text-text-secondary">{fmtDate(i.date)} - {i.type} - {i.reportedBy}</span>
                </div>
                <RowActions
                  label="Incident actions"
                  actions={[
                    { label: "Edit", icon: RiEditLine, hidden: !allow("sites", "edit"), onSelect: () => { setEditing(i); setOpen(true) } },
                    { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: !allow("sites", "delete"), onSelect: () => setDeleting(i) },
                  ]}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Pill color={sevColor[i.severity]}>{i.severity}</Pill>
                <Pill color={statusColor[i.status]}>{i.status}</Pill>
              </div>
              <p className="text-body-regular text-text-primary">{i.description}</p>
              {i.correctiveAction ? <p className="text-body-regular text-text-secondary">Action: {i.correctiveAction}</p> : null}
            </Card>
          ))}
        </div>
      )}
      <FormDialog isOpen={open} onOpenChange={setOpen} size="lg">
        {(close) => <IncidentForm siteId={siteId} incident={editing} close={close} />}
      </FormDialog>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject="this incident"
        onConfirm={() => {
          if (deleting) removeWithUndo(useIncidents, deleting.id, "Incident")
          setDeleting(null)
        }}
      />
    </SectionCard>
  )
}
