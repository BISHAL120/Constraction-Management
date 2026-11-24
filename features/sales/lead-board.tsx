"use client"

import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiAddLine, RiUserSearchLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useProperties } from "@/lib/store"
import { useAgents, useLeads } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import { UnitStatus } from "@/types"
import type { Lead, LeadStage } from "@/types/commercial-ext"
import { fmtMoneyCompact } from "@/features/commercial/lib"
import {
  EmptyBlock, FInput, FNumber, FSelect, FTextarea, FormDialog, KanbanBoard, SelectBox, Tag, Toolbar, type KanbanColumn,
} from "@/features/commercial/ui"
import { NewBookingDialog } from "./booking-list"

export const LEAD_STAGES: KanbanColumn[] = [
  { key: "lead", title: "Lead" }, { key: "contacted", title: "Contacted" }, { key: "site-visit", title: "Site visit" },
  { key: "negotiation", title: "Negotiation" }, { key: "booked", title: "Booked" }, { key: "contracted", title: "Contracted" },
  { key: "handover", title: "Handover" },
]
const SOURCES = ["website", "agent", "walk-in", "referral"]

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(6, "Phone is required"),
  email: z.string().email("Valid email required"),
  source: z.string().min(1),
  score: z.number().min(0).max(100),
  budget: z.number().min(0),
  interestedUnitId: z.string(),
  agentId: z.string(),
  notes: z.string(),
})
type Values = z.infer<typeof schema>
const EMPTY: Values = { name: "", phone: "", email: "", source: "website", score: 50, budget: 0, interestedUnitId: "", agentId: "", notes: "" }

const scoreColor = (n: number) => (n >= 80 ? "lime" : n >= 50 ? "yellow" : "rose")

export function LeadBoard() {
  const { items: leads, add, update } = useLeads()
  const units = useProperties((s) => s.items)
  const agents = useAgents((s) => s.items)
  const allow = useCan()
  const [search, setSearch] = useState("")
  const [source, setSource] = useState("all")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Lead | null>(null)
  const [deleting, setDeleting] = useState<Lead | null>(null)
  const [bookLead, setBookLead] = useState<Lead | null>(null)

  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: EMPTY })
  const email = form.watch("email")
  const phone = form.watch("phone")
  const duplicate = useMemo(
    () => leads.find((l) => l.id !== editing?.id && ((email && l.email.toLowerCase() === email.toLowerCase()) || (phone && l.phone === phone))),
    [leads, email, phone, editing],
  )
  useEffect(() => {
    if (formOpen)
      form.reset(editing ? { ...EMPTY, ...editing, interestedUnitId: editing.interestedUnitId ?? "", agentId: editing.agentId ?? "" } : EMPTY)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formOpen, editing])

  const filtered = leads
    .filter((l) => (source === "all" ? true : l.source === source))
    .filter((l) => `${l.name} ${l.email} ${l.phone}`.toLowerCase().includes(search.toLowerCase()))

  const save = form.handleSubmit((v) => {
    const data = {
      ...v, source: v.source as Lead["source"],
      interestedUnitId: v.interestedUnitId && v.interestedUnitId !== "none" ? v.interestedUnitId : undefined,
      agentId: v.agentId && v.agentId !== "none" ? v.agentId : undefined,
    }
    if (editing) { update(editing.id, data); toast.success("Lead updated") }
    else { add({ ...data, stage: "lead", createdAt: new Date().toISOString().slice(0, 10) }); toast.success("Lead captured") }
    setFormOpen(false)
  })

  const move = (lead: Lead, stage: string) => {
    if (stage === "booked" && lead.stage !== "booked") {
      const unit = units.find((u) => u.id === lead.interestedUnitId)
      if (!unit || unit.status !== UnitStatus.Available) {
        toast.error("Pick an available unit first", { description: "Edit the lead and choose an interested unit to book." })
        return
      }
      setBookLead(lead)
      return
    }
    update(lead.id, { stage: stage as LeadStage })
    toast.success(`${lead.name} moved to ${LEAD_STAGES.find((s) => s.key === stage)?.title}`)
  }

  return (
    <div className="flex flex-col gap-4">
      <Toolbar
        search={search} onSearch={setSearch} placeholder="Search leads"
        actions={allow("sales", "create") && <Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setFormOpen(true) }}>Capture lead</Button>}
      >
        <SelectBox label="Source" value={source} onChange={setSource} options={[{ value: "all", label: "All sources" }, ...SOURCES.map((s) => ({ value: s, label: s }))]} />
      </Toolbar>

      {leads.length === 0 ? (
        <EmptyBlock icon={RiUserSearchLine} title="No leads yet" description="Capture your first lead to start the pipeline." />
      ) : (
        <KanbanBoard
          columns={LEAD_STAGES}
          items={filtered}
          columnOf={(l) => l.stage}
          onMove={move}
          canMove={allow("sales", "edit")}
          renderCard={(l) => {
            const unit = units.find((u) => u.id === l.interestedUnitId)
            const agent = agents.find((a) => a.id === l.agentId)
            return (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-body-medium text-text-primary">{l.name}</span>
                  <Tag color={scoreColor(l.score)}>{`${l.score}`}</Tag>
                </div>
                <p className="text-caption-1-medium text-text-secondary">{l.source} · budget {fmtMoneyCompact(l.budget)}</p>
                {unit && <p className="truncate text-caption-1-medium text-text-secondary">{unit.name}</p>}
                {agent && <p className="text-caption-1-medium text-text-secondary">Agent: {agent.name}</p>}
                {allow("sales", "edit") && (
                  <div className="flex gap-1">
                    <Button size="xs" variant="ghost" onClick={() => { setEditing(l); setFormOpen(true) }}>Edit</Button>
                    {allow("sales", "delete") && <Button size="xs" variant="ghost" onClick={() => setDeleting(l)}>Delete</Button>}
                  </div>
                )}
              </div>
            )
          }}
        />
      )}

      <FormDialog isOpen={formOpen} onOpenChange={setFormOpen} title={editing ? "Edit lead" : "Capture lead"} submitLabel={editing ? "Save changes" : "Add lead"} size="lg" onSubmit={save}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FInput control={form.control} name="name" label="Name" />
          <FInput control={form.control} name="phone" label="Phone" type="tel" />
          <FInput control={form.control} name="email" label="Email" type="email" />
          <FSelect control={form.control} name="source" label="Source" options={SOURCES.map((s) => ({ value: s, label: s }))} />
          <FNumber control={form.control} name="score" label="Lead score (0-100)" />
          <FNumber control={form.control} name="budget" label="Budget (SGD)" step={10000} />
          <FSelect control={form.control} name="interestedUnitId" label="Interested unit" options={[{ value: "none", label: "None" }, ...units.filter((u) => u.status === UnitStatus.Available).map((u) => ({ value: u.id, label: u.name }))]} />
          <FSelect control={form.control} name="agentId" label="Agent" options={[{ value: "none", label: "None" }, ...agents.map((a) => ({ value: a.id, label: a.name }))]} />
        </div>
        {duplicate && (
          <p role="alert" className="rounded-xl bg-status-yellow-background px-3 py-2 text-body-regular text-status-yellow-text">
            Possible duplicate of {duplicate.name} ({duplicate.email}). You can still save.
          </p>
        )}
        <FTextarea control={form.control} name="notes" label="Notes" />
      </FormDialog>

      <NewBookingDialog isOpen={!!bookLead} onOpenChange={(o) => !o && setBookLead(null)} leadId={bookLead?.id} />
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={`lead ${deleting?.name ?? ""}`} onConfirm={() => deleting && removeWithUndo(useLeads, deleting.id, "Lead")} />
    </div>
  )
}
