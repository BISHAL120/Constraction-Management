"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiAddLine, RiCheckboxCircleLine, RiMailSendLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useClients, useTasks } from "@/lib/store"
import { useClientActivities, useCommTemplates, useOpportunities } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import { Priority, TaskStatus } from "@/types"
import type { ClientActivity, CommTemplate, Opportunity, OpportunityStage } from "@/types/commercial-ext"
import { fmtDate, fmtMoney, fmtMoneyCompact, todayISO } from "@/features/commercial/lib"
import { EmptyBlock, FDate, FInput, FNumber, FSelect, FTextarea, FormDialog, KanbanBoard, SelectBox, Tag, type KanbanColumn } from "@/features/commercial/ui"

/* ---------------------------------------------------------- activities */

export function logActivity(data: Omit<ClientActivity, "id" | "taskId">) {
  const client = useClients.getState().items.find((c) => c.id === data.clientId)
  let taskId: string | undefined
  if (data.followUpDate && client) {
    const t = useTasks.getState().add({
      title: `Follow up: ${client.companyName}`, description: data.title, status: TaskStatus.Todo, priority: Priority.Medium,
      siteName: "-", projectName: "CRM", assignedTo: client.relationshipManager, assignedBy: "CRM", createdDate: todayISO(), dueDate: data.followUpDate,
    })
    taskId = t.id
  }
  return useClientActivities.getState().add({ ...data, taskId })
}

export function completeFollowUp(a: ClientActivity) {
  useClientActivities.getState().update(a.id, { followUpDone: true })
  if (a.taskId) useTasks.getState().update(a.taskId, { status: TaskStatus.Done, completedDate: todayISO() })
  toast.success("Follow-up completed")
}

const actSchema = z.object({
  kind: z.string().min(1),
  title: z.string().min(2, "Title is required"),
  notes: z.string(),
  date: z.string().min(1, "Date is required"),
  followUpDate: z.string(),
})
type ActValues = z.infer<typeof actSchema>

export function ActivityDialog({ clientId, isOpen, onOpenChange }: { clientId: string; isOpen: boolean; onOpenChange: (o: boolean) => void }) {
  const form = useForm<ActValues>({ resolver: zodResolver(actSchema), defaultValues: { kind: "call", title: "", notes: "", date: todayISO(), followUpDate: "" } })
  useEffect(() => { if (isOpen) form.reset({ kind: "call", title: "", notes: "", date: todayISO(), followUpDate: "" }) }, [isOpen, form])
  const save = form.handleSubmit((v) => {
    logActivity({ clientId, kind: v.kind as ClientActivity["kind"], title: v.title, notes: v.notes, date: v.date, followUpDate: v.followUpDate || undefined, followUpDone: v.followUpDate ? false : undefined })
    toast.success(v.followUpDate ? "Activity logged and follow-up task created" : "Activity logged")
    onOpenChange(false)
  })
  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} title="Log activity" submitLabel="Log activity" onSubmit={save}>
      <FSelect control={form.control} name="kind" label="Type" options={["call", "email", "meeting", "note"].map((v) => ({ value: v, label: v }))} />
      <FInput control={form.control} name="title" label="Title" />
      <FTextarea control={form.control} name="notes" label="Notes" />
      <FDate control={form.control} name="date" label="Date" />
      <FDate control={form.control} name="followUpDate" label="Follow-up reminder (optional)" />
    </FormDialog>
  )
}

/** Follow-up reminders that appear as tasks due. Scoped to one client when `clientId` is given. */
export function FollowUps({ clientId }: { clientId?: string }) {
  const acts = useClientActivities((s) => s.items)
  const clients = useClients((s) => s.items)
  const allow = useCan()
  const today = todayISO()
  const rows = useMemo(
    () => acts.filter((a) => a.followUpDate && !a.followUpDone && (clientId ? a.clientId === clientId : true)).sort((a, b) => a.followUpDate!.localeCompare(b.followUpDate!)),
    [acts, clientId],
  )
  if (rows.length === 0) return <EmptyBlock icon={RiCheckboxCircleLine} title="No follow-ups due" description="Log an activity with a follow-up date to create a reminder." />
  return (
    <ul className="divide-y divide-border-button-default">
      {rows.map((a) => {
        const c = clients.find((x) => x.id === a.clientId)
        const overdue = a.followUpDate! < today
        return (
          <li key={a.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="text-body-medium text-text-primary">{a.title}</p>
              <p className="text-body-regular text-text-secondary">
                {c ? <Link className="underline" href={`/clients/${c.id}`}>{c.companyName}</Link> : a.clientId} · due {fmtDate(a.followUpDate)}
              </p>
            </div>
            <Tag color={overdue ? "rose" : a.followUpDate === today ? "yellow" : "neutral"}>{overdue ? "Overdue" : a.followUpDate === today ? "Due today" : "Upcoming"}</Tag>
            {allow("clients", "edit") && <Button size="small" variant="secondary" onClick={() => completeFollowUp(a)}>Done</Button>}
          </li>
        )
      })}
    </ul>
  )
}

/* -------------------------------------------------------- opportunities */

const STAGES: KanbanColumn[] = [
  { key: "prospecting", title: "Prospecting" }, { key: "proposal", title: "Proposal" }, { key: "negotiation", title: "Negotiation" },
  { key: "won", title: "Won" }, { key: "lost", title: "Lost" },
]
const oppSchema = z.object({
  title: z.string().min(3, "Title is required"),
  clientId: z.string().min(1, "Choose a client"),
  value: z.number().min(0),
  closeDate: z.string().min(1, "Close date is required"),
})
type OppValues = z.infer<typeof oppSchema>

export function Opportunities({ clientId }: { clientId?: string }) {
  const { items, add, update } = useOpportunities()
  const clients = useClients((s) => s.items)
  const allow = useCan()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Opportunity | null>(null)
  const [deleting, setDeleting] = useState<Opportunity | null>(null)
  const form = useForm<OppValues>({ resolver: zodResolver(oppSchema), defaultValues: { title: "", clientId: clientId ?? "", value: 0, closeDate: todayISO() } })
  useEffect(() => {
    if (open) form.reset(editing ? { title: editing.title, clientId: editing.clientId, value: editing.value, closeDate: editing.closeDate } : { title: "", clientId: clientId ?? "", value: 0, closeDate: todayISO() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing])
  const list = items.filter((o) => (clientId ? o.clientId === clientId : true))
  const open$ = list.filter((o) => o.stage !== "won" && o.stage !== "lost")
  const save = form.handleSubmit((v) => {
    const owner = clients.find((c) => c.id === v.clientId)?.relationshipManager ?? ""
    if (editing) { update(editing.id, v); toast.success("Opportunity updated") } else { add({ ...v, stage: "prospecting", owner }); toast.success("Opportunity created") }
    setOpen(false)
  })
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body-regular text-text-secondary">Open pipeline {fmtMoney(open$.reduce((a, o) => a + o.value, 0))} across {open$.length} deal(s)</p>
        {allow("clients", "create") && <Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setOpen(true) }}>New opportunity</Button>}
      </div>
      <KanbanBoard
        columns={STAGES}
        items={list}
        columnOf={(o) => o.stage}
        canMove={allow("clients", "edit")}
        onMove={(o, stage) => { update(o.id, { stage: stage as OpportunityStage }); toast.success(`Moved to ${stage}`) }}
        renderCard={(o) => (
          <div className="flex flex-col gap-1">
            <span className="text-body-medium text-text-primary">{o.title}</span>
            <p className="text-caption-1-medium text-text-secondary">{clients.find((c) => c.id === o.clientId)?.companyName ?? o.clientId}</p>
            <p className="text-caption-1-medium text-text-secondary">{fmtMoneyCompact(o.value)} · close {fmtDate(o.closeDate, "d MMM yy")}</p>
            {allow("clients", "edit") && (
              <div className="flex gap-1">
                <Button size="xs" variant="ghost" onClick={() => { setEditing(o); setOpen(true) }}>Edit</Button>
                {allow("clients", "delete") && <Button size="xs" variant="ghost" onClick={() => setDeleting(o)}>Delete</Button>}
              </div>
            )}
          </div>
        )}
      />
      <FormDialog isOpen={open} onOpenChange={setOpen} title={editing ? "Edit opportunity" : "New opportunity"} onSubmit={save}>
        <FInput control={form.control} name="title" label="Title" />
        <FSelect control={form.control} name="clientId" label="Client" options={clients.map((c) => ({ value: c.id, label: c.companyName }))} />
        <FNumber control={form.control} name="value" label="Value (SGD)" step={10000} />
        <FDate control={form.control} name="closeDate" label="Expected close" />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={`opportunity ${deleting?.title ?? ""}`} onConfirm={() => deleting && removeWithUndo(useOpportunities, deleting.id, "Opportunity")} />
    </div>
  )
}

/* ------------------------------------------------------------ templates */

export function SendTemplateDialog({
  template, clientId, isOpen, onOpenChange,
}: { template: CommTemplate | null; clientId?: string; isOpen: boolean; onOpenChange: (o: boolean) => void }) {
  const clients = useClients((s) => s.items)
  const [picked, setTarget] = useState("")
  const target = clientId ?? picked
  if (!template) return null
  const client = clients.find((c) => c.id === target)
  const body = template.body.replace(/\{\{name\}\}/g, client?.name ?? "{{name}}")
  const send = () => {
    if (!client) { toast.error("Choose a client first"); return }
    logActivity({ clientId: client.id, kind: template.channel === "email" ? "email" : "note", title: `${template.name} sent via ${template.channel}`, notes: body, date: todayISO(), channel: template.channel })
    toast.success(`Mock ${template.channel} sent to ${client.name}`)
    onOpenChange(false)
  }
  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} title={`Send: ${template.name}`} description="Mock send. The message is logged in the client's activity timeline." submitLabel="Send" onSubmit={(e) => { e.preventDefault(); send() }}>
      {!clientId && <SelectBox label="Client" value={target} onChange={setTarget} placeholder="Choose client" options={clients.map((c) => ({ value: c.id, label: c.companyName }))} />}
      <div className="rounded-2xl bg-background-secondary-default p-3">
        <Tag color="soft">{template.channel}</Tag>
        {template.subject && <p className="mt-2 text-body-medium text-text-primary">{template.subject}</p>}
        <p className="mt-1 whitespace-pre-wrap text-body-regular text-text-secondary">{body}</p>
      </div>
    </FormDialog>
  )
}

const tplSchema = z.object({ name: z.string().min(2, "Name is required"), channel: z.string(), subject: z.string(), body: z.string().min(5, "Message is required") })
type TplValues = z.infer<typeof tplSchema>

export function Templates({ clientId }: { clientId?: string }) {
  const { items, add, update } = useCommTemplates()
  const allow = useCan()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CommTemplate | null>(null)
  const [sending, setSending] = useState<CommTemplate | null>(null)
  const [deleting, setDeleting] = useState<CommTemplate | null>(null)
  const form = useForm<TplValues>({ resolver: zodResolver(tplSchema), defaultValues: { name: "", channel: "email", subject: "", body: "" } })
  useEffect(() => {
    if (open) form.reset(editing ?? { name: "", channel: "email", subject: "", body: "" })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing])
  const save = form.handleSubmit((v) => {
    const data = { ...v, channel: v.channel as CommTemplate["channel"] }
    if (editing) update(editing.id, data); else add(data)
    toast.success("Template saved")
    setOpen(false)
  })
  return (
    <div className="flex flex-col gap-4">
      {allow("clients", "create") && <div className="flex justify-end"><Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setOpen(true) }}>New template</Button></div>}
      {items.length === 0 ? <EmptyBlock icon={RiMailSendLine} title="No templates" /> : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {items.map((t) => (
            <li key={t.id} className="flex flex-col gap-2 rounded-3xl border border-border-button-default bg-background-primary-default p-4">
              <div className="flex items-center justify-between gap-2"><span className="text-body-medium text-text-primary">{t.name}</span><Tag color="soft">{t.channel}</Tag></div>
              <p className="line-clamp-3 text-body-regular text-text-secondary">{t.body}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="small" leadingIcon={RiMailSendLine} onClick={() => setSending(t)}>Send</Button>
                {allow("clients", "edit") && <Button size="small" variant="secondary" onClick={() => { setEditing(t); setOpen(true) }}>Edit</Button>}
                {allow("clients", "delete") && <Button size="small" variant="ghost" onClick={() => setDeleting(t)}>Delete</Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <FormDialog isOpen={open} onOpenChange={setOpen} title={editing ? "Edit template" : "New template"} onSubmit={save}>
        <FInput control={form.control} name="name" label="Name" />
        <FSelect control={form.control} name="channel" label="Channel" options={[{ value: "email", label: "Email" }, { value: "whatsapp", label: "WhatsApp" }, { value: "sms", label: "SMS" }]} />
        <FInput control={form.control} name="subject" label="Subject (email only)" />
        <FTextarea control={form.control} name="body" label="Message ({{name}} is replaced)" rows={5} />
      </FormDialog>
      <SendTemplateDialog template={sending} clientId={clientId} isOpen={!!sending} onOpenChange={(o) => !o && setSending(null)} />
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={`template ${deleting?.name ?? ""}`} onConfirm={() => deleting && removeWithUndo(useCommTemplates, deleting.id, "Template")} />
    </div>
  )
}
